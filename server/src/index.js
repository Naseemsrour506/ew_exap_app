import express from "express";
import cors from "cors";
import pool from "./db/connect.js";
import authRoutes from "./routes/auth.routes.js";
import { requireAuth, requireRole } from "./middleware/auth.middleware.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Request logger must run BEFORE any route that ends the request,
// otherwise those routes (e.g. /api/auth/*) are never logged.
app.use((req, res, next) => {
  console.log(`Incoming request: ${req.method} ${req.url}`);
  next();
});

app.use("/api/auth", authRoutes);

app.get("/api/ping", (req, res) => {
  res.json({
    success: true,
    message: "Backend is running",
  });
});

function toSlug(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function legacyStudentId(dbId) {
  return `s${dbId}`;
}

function legacyTeacherId(dbId) {
  return `t${dbId}`;
}

function normalizeLegacyNumber(value, prefix) {
  const str = String(value);

  if (/^\d+$/.test(str)) {
    return Number(str);
  }

  if (str.startsWith(prefix)) {
    const numberPart = str.slice(prefix.length);
    if (/^\d+$/.test(numberPart)) {
      return Number(numberPart);
    }
  }

  return null;
}

function normalizeStudentId(value) {
  return normalizeLegacyNumber(value, "s");
}

function normalizeTeacherId(value) {
  return normalizeLegacyNumber(value, "t");
}

async function normalizeCourseId(value) {
  const str = String(value);
  const result = await pool.query(
    `
    SELECT id
    FROM courses
    WHERE id::text = $1
       OR LOWER(REPLACE(title, ' ', '-')) = $1
    LIMIT 1
    `,
    [str]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0].id;
}

function mapExam(row) {
  return {
    id: String(row.id),
    title: row.title,
    courseId: row.course_slug,
    dbCourseId: row.course_id,
    teacherId: legacyTeacherId(row.teacher_id),
    dbTeacherId: row.teacher_id,
    date: row.date,
    duration: row.duration,
    location: row.location,
    description: row.description,
    status: row.status,
    maxStudents: row.max_students,
    registeredCount: Number(row.registered_count || 0),
    questions: row.questions || [],
    createdAt: row.created_at,
  };
}

// Returns a copy of the exam with correctAnswerIndex removed from each question.
// Used to hide answers from students while leaving teacher responses intact.
function stripCorrectAnswers(exam) {
  if (!exam) return exam;
  return {
    ...exam,
    questions: (exam.questions || []).map((q) => {
      const { correctAnswerIndex, ...rest } = q;
      return rest;
    }),
  };
}

function mapResult(row) {
  return {
    id: row.id,
    studentId: legacyStudentId(row.student_id),
    examId: String(row.exam_id),
    examTitle: row.exam_title,
    studentName: row.student_name,
    score: row.score === null ? null : Number(row.score),
    totalQuestions: row.total_questions,
    date: row.completed_at,
    feedback: row.feedback,
    published: row.published,
  };
}

async function getExamById(examId) {
  const result = await pool.query(
    `
    SELECT
      e.*,
      LOWER(REPLACE(c.title, ' ', '-')) AS course_slug,
      COALESCE(
        (SELECT COUNT(*) FROM registrations r WHERE r.exam_id = e.id),
        0
      ) AS registered_count
    FROM exams e
    JOIN courses c ON c.id = e.course_id
    WHERE e.id = $1
    `,
    [examId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapExam(result.rows[0]);
}

/* =========================
   REGISTRATIONS ROUTES
========================= */

app.get("/api/registrations/student/:studentId", async (req, res) => {
  const studentId = normalizeStudentId(req.params.studentId);

  if (!studentId) {
    return res.status(400).json({ message: "Invalid studentId" });
  }

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM registrations
      WHERE student_id = $1
      ORDER BY registered_at DESC
      `,
      [studentId]
    );

    const registrations = result.rows.map((row) => ({
      id: String(row.id),
      studentId: legacyStudentId(row.student_id),
      examId: String(row.exam_id),
      registeredAt: row.registered_at,
    }));

    res.json(registrations);
  } catch (error) {
    console.error("Error loading registrations:", error);
    res.status(500).json({ message: "Failed to load registrations" });
  }
});

app.post("/api/registrations", requireAuth, requireRole("student"), async (req, res) => {
  // Ownership: a student can only register themselves — never trust req.body.studentId.
  const studentId = req.user.id;
  const examId = Number(req.body.examId);

  if (!studentId || !examId) {
    return res.status(400).json({
      success: false,
      message: "studentId and examId are required",
    });
  }

  try {
    const exam = await getExamById(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    if (exam.status !== "registration_open") {
      return res.status(400).json({
        success: false,
        message: "Registration is not open for this exam",
      });
    }

    if (exam.maxStudents > 0 && exam.registeredCount >= exam.maxStudents) {
      return res.status(400).json({
        success: false,
        message: "Exam is full",
      });
    }

    const inserted = await pool.query(
      `
      INSERT INTO registrations (student_id, exam_id)
      VALUES ($1, $2)
      RETURNING *
      `,
      [studentId, examId]
    );

    const updatedExam = await getExamById(examId);

    res.status(201).json({
      success: true,
      registration: {
        id: String(inserted.rows[0].id),
        studentId: legacyStudentId(inserted.rows[0].student_id),
        examId: String(inserted.rows[0].exam_id),
        registeredAt: inserted.rows[0].registered_at,
      },
      // Student-only route: strip correctAnswerIndex from the returned exam.
      exam: stripCorrectAnswers(updatedExam),
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Already registered",
      });
    }

    console.error("Error creating registration:", error);
    res.status(500).json({ message: "Failed to register for exam" });
  }
});

/* =========================
   EXAMS ROUTES
========================= */

app.get("/api/exams", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        e.*,
        LOWER(REPLACE(c.title, ' ', '-')) AS course_slug,
        COALESCE(
          (SELECT COUNT(*) FROM registrations r WHERE r.exam_id = e.id),
          0
        ) AS registered_count
      FROM exams e
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.id
      `
    );

    const exams = result.rows.map(mapExam);
    // Students must never receive correctAnswerIndex; teachers get full questions.
    const payload =
      req.user.role === "student" ? exams.map(stripCorrectAnswers) : exams;

    res.json(payload);
  } catch (error) {
    console.error("Error loading exams:", error);
    res.status(500).json({ message: "Failed to load exams" });
  }
});

app.get("/api/exams/:examId/registered-students", async (req, res) => {
  const examId = Number(req.params.examId);

  if (!examId) {
    return res.status(400).json({ message: "Invalid examId" });
  }

  try {
    const result = await pool.query(
      `
      SELECT
        s.id AS student_id,
        s.name,
        s.email,
        r.registered_at
      FROM registrations r
      JOIN students s ON s.id = r.student_id
      WHERE r.exam_id = $1
      ORDER BY s.name
      `,
      [examId]
    );

    const students = result.rows.map((row) => ({
      studentId: legacyStudentId(row.student_id),
      dbStudentId: row.student_id,
      name: row.name,
      email: row.email,
      registrationDate: row.registered_at,
    }));

    res.json(students);
  } catch (error) {
    console.error("Error loading registered students:", error);
    res.status(500).json({ message: "Failed to load registered students" });
  }
});

app.get("/api/exams/:id", requireAuth, async (req, res) => {
  const examId = Number(req.params.id);

  if (!examId) {
    return res.status(400).json({ message: "Invalid exam id" });
  }

  try {
    const exam = await getExamById(examId);

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    // Students must never receive correctAnswerIndex; teachers get full questions.
    res.json(req.user.role === "student" ? stripCorrectAnswers(exam) : exam);
  } catch (error) {
    console.error("Error loading exam:", error);
    res.status(500).json({ message: "Failed to load exam" });
  }
});

app.post("/api/exams", requireAuth, requireRole("teacher"), async (req, res) => {
  try {
    const courseId = await normalizeCourseId(req.body.courseId);
    // Ownership: an exam is always created as the logged-in teacher — never trust req.body.teacherId.
    const teacherId = req.user.id;

    if (!courseId) {
      return res.status(400).json({ message: "Invalid courseId" });
    }

    const result = await pool.query(
      `
      INSERT INTO exams
      (title, course_id, teacher_id, date, duration, location, description, status, max_students, questions)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id
      `,
      [
        req.body.title,
        courseId,
        teacherId,
        req.body.date,
        Number(req.body.duration),
        req.body.location || null,
        req.body.description || null,
        req.body.status || "draft",
        Number(req.body.maxStudents || 0),
        JSON.stringify(req.body.questions || []),
      ]
    );

    const newExam = await getExamById(result.rows[0].id);
    res.status(201).json(newExam);
  } catch (error) {
    console.error("Error creating exam:", error);
    res.status(500).json({ message: "Failed to create exam" });
  }
});

app.put("/api/exams/:id", requireAuth, requireRole("teacher"), async (req, res) => {
  const examId = Number(req.params.id);

  if (!examId) {
    return res.status(400).json({ message: "Invalid exam id" });
  }

  try {
    // Ownership: the exam must exist and belong to this teacher.
    const existing = await pool.query(
      "SELECT teacher_id FROM exams WHERE id = $1",
      [examId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    if (existing.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own exams" });
    }

    const courseId = await normalizeCourseId(req.body.courseId);
    const teacherId = req.user.id;

    if (!courseId) {
      return res.status(400).json({ message: "Invalid courseId" });
    }

    const result = await pool.query(
      `
      UPDATE exams
      SET
        title = $1,
        course_id = $2,
        teacher_id = $3,
        date = $4,
        duration = $5,
        location = $6,
        description = $7,
        status = $8,
        max_students = $9,
        questions = $10
      WHERE id = $11
      RETURNING id
      `,
      [
        req.body.title,
        courseId,
        teacherId,
        req.body.date,
        Number(req.body.duration),
        req.body.location || null,
        req.body.description || null,
        req.body.status || "draft",
        Number(req.body.maxStudents || 0),
        JSON.stringify(req.body.questions || []),
        examId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    const updatedExam = await getExamById(examId);
    res.json(updatedExam);
  } catch (error) {
    console.error("Error updating exam:", error);
    res.status(500).json({ message: "Failed to update exam" });
  }
});

app.delete("/api/exams/:id", requireAuth, requireRole("teacher"), async (req, res) => {
  const examId = Number(req.params.id);

  if (!examId) {
    return res.status(400).json({ message: "Invalid exam id" });
  }

  try {
    // Ownership: the exam must exist and belong to this teacher.
    const existing = await pool.query(
      "SELECT teacher_id FROM exams WHERE id = $1",
      [examId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    if (existing.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own exams" });
    }

    await pool.query("DELETE FROM exams WHERE id = $1", [examId]);

    res.json({ message: "Exam deleted" });
  } catch (error) {
    console.error("Error deleting exam:", error);
    res.status(500).json({ message: "Failed to delete exam" });
  }
});

/* =========================
   COURSES ROUTES
========================= */

app.get("/api/courses", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        c.*,
        LOWER(REPLACE(c.title, ' ', '-')) AS course_slug,
        t.name AS teacher_name,
        COALESCE(
          json_agg(sc.student_id) FILTER (WHERE sc.student_id IS NOT NULL),
          '[]'
        ) AS student_ids
      FROM courses c
      LEFT JOIN teachers t ON t.id = c.teacher_id
      LEFT JOIN student_courses sc ON sc.course_id = c.id
      GROUP BY c.id, t.name
      ORDER BY c.id
      `
    );

    const courses = result.rows.map((row) => ({
      id: row.course_slug,
      dbId: row.id,
      title: row.title,
      description: row.description,
      teacherId: legacyTeacherId(row.teacher_id),
      dbTeacherId: row.teacher_id,
      teacherName: row.teacher_name || null,
      studentIds: row.student_ids.map((id) => legacyStudentId(id)),
      createdAt: row.created_at,
    }));

    res.json(courses);
  } catch (error) {
    console.error("Error loading courses:", error);
    res.status(500).json({ message: "Failed to load courses" });
  }
});

app.post("/api/courses", requireAuth, requireRole("teacher"), async (req, res) => {
  // Ownership: a course is always created for the logged-in teacher —
  // never trust req.body.teacherId.
  const teacherId = req.user.id;
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!title) {
    return res.status(400).json({ message: "Course title is required" });
  }

  try {
    const inserted = await pool.query(
      `
      INSERT INTO courses (title, description, teacher_id)
      VALUES ($1, $2, $3)
      RETURNING id
      `,
      [title, description || null, teacherId]
    );

    // Re-select so the response matches the GET /api/courses shape exactly
    // (including the generated slug id and an empty studentIds list).
    const result = await pool.query(
      `
      SELECT
        c.*,
        LOWER(REPLACE(c.title, ' ', '-')) AS course_slug,
        t.name AS teacher_name,
        COALESCE(
          json_agg(sc.student_id) FILTER (WHERE sc.student_id IS NOT NULL),
          '[]'
        ) AS student_ids
      FROM courses c
      LEFT JOIN teachers t ON t.id = c.teacher_id
      LEFT JOIN student_courses sc ON sc.course_id = c.id
      WHERE c.id = $1
      GROUP BY c.id, t.name
      `,
      [inserted.rows[0].id]
    );

    const row = result.rows[0];
    res.status(201).json({
      id: row.course_slug,
      dbId: row.id,
      title: row.title,
      description: row.description,
      teacherId: legacyTeacherId(row.teacher_id),
      dbTeacherId: row.teacher_id,
      teacherName: row.teacher_name || null,
      studentIds: row.student_ids.map((id) => legacyStudentId(id)),
      createdAt: row.created_at,
    });
  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({ message: "Failed to create course" });
  }
});

app.post("/api/courses/join", requireAuth, requireRole("student"), async (req, res) => {
  // Ownership: a student can only enroll themselves — never trust req.body.studentId.
  const studentId = req.user.id;

  try {
    const courseId = await normalizeCourseId(req.body.courseId);

    if (!courseId) {
      return res.status(404).json({ message: "Course not found" });
    }

    await pool.query(
      `
      INSERT INTO student_courses (student_id, course_id)
      VALUES ($1, $2)
      ON CONFLICT (student_id, course_id) DO NOTHING
      `,
      [studentId, courseId]
    );

    res.json({
      success: true,
      studentId: legacyStudentId(studentId),
      courseId: req.body.courseId,
    });
  } catch (error) {
    console.error("Error joining course:", error);
    res.status(500).json({ message: "Failed to join course" });
  }
});

/* =========================
   RESULTS ROUTES
========================= */

app.get("/api/results", async (req, res) => {
  try {
    const conditions = [];
    const values = [];

    if (req.query.studentId) {
      const studentId = normalizeStudentId(req.query.studentId);

      if (!studentId) {
        return res.status(400).json({ message: "Invalid studentId" });
      }

      values.push(studentId);
      conditions.push(`r.student_id = $${values.length}`);
      // A student sees ALL of their own rows (published or not) so the client
      // can tell which exams are already submitted. Grade data on unpublished
      // rows is masked below.
    }

    if (req.query.teacherId) {
      const teacherId = normalizeTeacherId(req.query.teacherId);

      if (!teacherId) {
        return res.status(400).json({ message: "Invalid teacherId" });
      }

      values.push(teacherId);
      conditions.push(`e.teacher_id = $${values.length}`);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await pool.query(
      `
      SELECT
        r.*,
        e.title AS exam_title,
        s.name AS student_name
      FROM results r
      JOIN exams e ON e.id = r.exam_id
      JOIN students s ON s.id = r.student_id
      ${whereSql}
      ORDER BY r.completed_at DESC
      `,
      values
    );

    let payload = result.rows.map(mapResult);

    // Student view: hide grade data for results the teacher hasn't published
    // yet. examId/examTitle/date/published remain so the client can mark the
    // exam as submitted without exposing the score.
    if (req.query.studentId) {
      payload = payload.map((r) =>
        r.published
          ? r
          : { ...r, score: null, totalQuestions: null, feedback: null }
      );
    }

    res.json(payload);
  } catch (error) {
    console.error("Error loading results:", error);
    res.status(500).json({ message: "Failed to load results" });
  }
});

app.get(
  "/api/results/exam/:examId",
  requireAuth,
  requireRole("teacher"),
  async (req, res) => {
    const examId = Number(req.params.examId);

    if (!examId) {
      return res.status(400).json({ message: "Invalid examId" });
    }

    try {
      // Ownership check: the exam must exist and belong to this teacher.
      const examRes = await pool.query(
        "SELECT teacher_id FROM exams WHERE id = $1",
        [examId]
      );

      if (examRes.rows.length === 0) {
        return res.status(404).json({ message: "Exam not found" });
      }

      if (examRes.rows[0].teacher_id !== req.user.id) {
        return res.status(403).json({
          message: "You can only review submissions for your own exams",
        });
      }

      const result = await pool.query(
        `
        SELECT
          r.*,
          e.title AS exam_title,
          s.name AS student_name
        FROM results r
        JOIN exams e ON e.id = r.exam_id
        JOIN students s ON s.id = r.student_id
        WHERE r.exam_id = $1
        ORDER BY r.completed_at DESC
        `,
        [examId]
      );

      // This route (only) exposes answers, without changing the shared mapResult.
      const submissions = result.rows.map((row) => ({
        ...mapResult(row),
        answers: row.answers || null,
      }));

      res.json(submissions);
    } catch (error) {
      console.error("Error loading exam submissions:", error);
      res.status(500).json({ message: "Failed to load submissions" });
    }
  }
);

app.post("/api/results", requireAuth, requireRole("student"), async (req, res) => {
  // Ownership: a student can only submit results for themselves — never trust req.body.studentId.
  const studentId = req.user.id;
  const examId = Number(req.body.examId);

  if (!examId) {
    return res.status(400).json({ message: "Invalid examId" });
  }

  try {
    // Load the authoritative questions from the DB and grade on the server.
    // req.body.score / totalQuestions / feedback are ignored (untrusted).
    const examRes = await pool.query(
      "SELECT questions FROM exams WHERE id = $1",
      [examId]
    );

    if (examRes.rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    // A student may submit each exam only once. Check for an existing result
    // before inserting. This is an app-level guard (not atomic) since we are
    // not changing the schema; a unique constraint would be the airtight fix.
    const existing = await pool.query(
      "SELECT 1 FROM results WHERE student_id = $1 AND exam_id = $2",
      [studentId, examId]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Exam already submitted",
      });
    }

    const questions = examRes.rows[0].questions || [];
    const answers = req.body.answers || {};

    const totalQuestions = questions.length;
    let score = 0;
    for (const q of questions) {
      if (Number(answers[q.id]) === q.correctAnswerIndex) {
        score++;
      }
    }

    const ratio = totalQuestions > 0 ? score / totalQuestions : 0;
    const feedback = ratio >= 0.6 ? "Great job!" : "Keep practicing!";

    const result = await pool.query(
      `
      INSERT INTO results
      (student_id, exam_id, score, total_questions, feedback, answers)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
      `,
      [
        studentId,
        examId,
        score,
        totalQuestions,
        feedback,
        req.body.answers ? JSON.stringify(req.body.answers) : null,
      ]
    );

    const saved = await pool.query(
      `
      SELECT
        r.*,
        e.title AS exam_title,
        s.name AS student_name
      FROM results r
      JOIN exams e ON e.id = r.exam_id
      JOIN students s ON s.id = r.student_id
      WHERE r.id = $1
      `,
      [result.rows[0].id]
    );

    res.status(201).json(mapResult(saved.rows[0]));
  } catch (error) {
    console.error("Error creating result:", error);
    res.status(500).json({ message: "Failed to save result" });
  }
});

app.patch(
  "/api/results/:id",
  requireAuth,
  requireRole("teacher"),
  async (req, res) => {
    const resultId = Number(req.params.id);

    if (!resultId) {
      return res.status(400).json({ message: "Invalid result id" });
    }

    const { published } = req.body;

    if (typeof published !== "boolean") {
      return res
        .status(400)
        .json({ message: "published (boolean) is required" });
    }

    try {
      // Ownership: the result's exam must belong to this teacher.
      const ownerRes = await pool.query(
        `
        SELECT e.teacher_id
        FROM results r
        JOIN exams e ON e.id = r.exam_id
        WHERE r.id = $1
        `,
        [resultId]
      );

      if (ownerRes.rows.length === 0) {
        return res.status(404).json({ message: "Result not found" });
      }

      if (ownerRes.rows[0].teacher_id !== req.user.id) {
        return res.status(403).json({
          message: "You can only publish results for your own exams",
        });
      }

      await pool.query("UPDATE results SET published = $1 WHERE id = $2", [
        published,
        resultId,
      ]);

      const saved = await pool.query(
        `
        SELECT
          r.*,
          e.title AS exam_title,
          s.name AS student_name
        FROM results r
        JOIN exams e ON e.id = r.exam_id
        JOIN students s ON s.id = r.student_id
        WHERE r.id = $1
        `,
        [resultId]
      );

      res.json(mapResult(saved.rows[0]));
    } catch (error) {
      console.error("Error updating result publish state:", error);
      res.status(500).json({ message: "Failed to update result" });
    }
  }
);

/* =========================
   404
========================= */

app.use((req, res) => {
  console.log(`404: No route found for ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found.`,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});