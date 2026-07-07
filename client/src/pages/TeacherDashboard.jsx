import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import NotifyService from '../services/NotifyService';
import ResultService from '../services/ResultService';
import CourseService from '../services/CourseService';

// Average score (as a percentage of score / totalQuestions) for a list of
// results. Returns 'N/A' when there are none and avoids division by zero.
function calcAveragePercent(resultsArr) {
  const safe = Array.isArray(resultsArr) ? resultsArr : [];
  if (safe.length === 0) return 'N/A';
  const totalPercent = safe.reduce((sum, r) => {
    const total = Number(r.totalQuestions);
    const score = Number(r.score);
    const percent = total > 0 ? (score / total) * 100 : 0;
    return sum + percent;
  }, 0);
  return Math.round(totalPercent / safe.length) + '%';
}

// Build per-course statistics from the teacher's own exams and results.
// Exams are grouped by courseId; the (real) course title is looked up from
// the fetched courses, falling back to "Course {id}" when unavailable.
function buildCourseStats(examsArr, resultsArr, coursesArr) {
  const safeExams = Array.isArray(examsArr) ? examsArr : [];
  const safeResults = Array.isArray(resultsArr) ? resultsArr : [];
  const safeCourses = Array.isArray(coursesArr) ? coursesArr : [];

  const titleById = {};
  safeCourses.forEach(c => { titleById[String(c.id)] = c.title; });

  const groups = {};
  safeExams.forEach(e => {
    const cid = String(e.courseId);
    if (!groups[cid]) groups[cid] = [];
    groups[cid].push(e);
  });

  return Object.keys(groups).map(cid => {
    const courseExams = groups[cid];
    const examIds = new Set(courseExams.map(e => String(e.id)));
    const courseResults = safeResults.filter(r => examIds.has(String(r.examId)));
    return {
      courseId: cid,
      title: titleById[cid] || `Course ${cid}`,
      examCount: courseExams.length,
      openCount: courseExams.filter(e => e.status === 'registration_open').length,
      completedCount: courseExams.filter(e => e.status === 'completed').length,
      submissions: courseResults.length,
      averageScore: calcAveragePercent(courseResults),
    };
  });
}

function TeacherDashboard({ user, onViewExams, onViewGrades, onCreateCourse, onViewCourseExams }) {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);

  // Small guards so clicking a card is a no-op if the nav callback is missing.
  const goExams = (status) => { if (onViewExams) onViewExams(status); };
  const goGrades = (published) => { if (onViewGrades) onViewGrades(published); };
  const goCourse = (courseId) => { if (onViewCourseExams) onViewCourseExams(courseId); };

  useEffect(() => {
    if (user && user.id) {
      loadExams();
    } else {
      setIsLoading(false);
      setError("User information missing.");
    }
  }, [user]);

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Load exams, results and courses together so the stats stay in sync.
      // All three are scoped to the logged-in teacher.
      const [examsData, resultsData, coursesData] = await Promise.all([
        ExamService.getExamsByTeacherId(user.id),
        ResultService.getResultsByTeacherId(user.id),
        CourseService.getCoursesByTeacherId(user.id),
      ]);
      setExams(Array.isArray(examsData) ? examsData : []);
      setResults(Array.isArray(resultsData) ? resultsData : []);
      setTeacherCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (err) {
      setError("Failed to load exams. Please make sure the backend server is running on port 3001.");
      console.error("TeacherDashboard loadExams error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (examId, newStatus) => {
    try {
      await ExamService.changeExamStatus(examId, newStatus);
      NotifyService.success(`Exam status updated to ${ExamService.formatStatus(newStatus)}`);
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to update status");
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await ExamService.deleteExam(examId);
        NotifyService.success("Exam deleted successfully");
        await loadExams();
      } catch (err) {
        NotifyService.error("Failed to delete exam");
      }
    }
  };

  const handleEdit = (exam) => {
    setEditingExam({ ...exam });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await ExamService.updateExam(editingExam.id, editingExam);
      NotifyService.success("Exam updated successfully");
      setEditingExam(null);
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to update exam");
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exams, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "my_exams.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    NotifyService.info("Exams exported to JSON");
  };

  // Resolve a course title from the teacher's REAL (backend) courses.
  // Falls back to "Course {id}" when the course isn't loaded.
  const getCourseTitle = (courseId) => {
    const course = (Array.isArray(teacherCourses) ? teacherCourses : [])
      .find(c => String(c.id) === String(courseId));
    return course ? course.title : `Course ${courseId}`;
  };

  if (!user) return <div className="page-card"><p>Access Denied. Please login.</p></div>;
  if (isLoading) return <div className="page-card"><p>Loading dashboard...</p></div>;
  if (error) return (
    <div className="page-card">
      <p style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

  // Safe arrays so the stats never crash on unexpected (non-array) API data.
  const safeExams = Array.isArray(exams) ? exams : [];
  const safeResults = Array.isArray(results) ? results : [];

  // Exam status counts (already scoped to this teacher's exams).
  const stats = {
    total: safeExams.length,
    draft: safeExams.filter(e => e.status === 'draft').length,
    scheduled: safeExams.filter(e => e.status === 'scheduled').length,
    open: safeExams.filter(e => e.status === 'registration_open').length,
    completed: safeExams.filter(e => e.status === 'completed').length,
  };

  // Result-based statistics (already scoped to this teacher's results).
  const publishedResults = safeResults.filter(r => r.published === true);
  const unpublishedResults = safeResults.filter(r => r.published !== true);

  const resultStats = {
    totalSubmissions: safeResults.length,
    published: publishedResults.length,
    unpublished: unpublishedResults.length,
    averageScore: calcAveragePercent(safeResults),
  };

  // Per-course statistics for this teacher, from real exams/results/courses.
  const courseStats = buildCourseStats(safeExams, safeResults, teacherCourses);

  return (
    <div className="page-card">
      <div className="page-header">
        <div>
          <h2>Teacher Dashboard</h2>
          <p className="subtitle">Welcome back, <strong>{user.fullName}</strong></p>
        </div>
        <div className="page-header-actions">
          {onCreateCourse && (
            <button onClick={onCreateCourse} className="success">+ Create Course</button>
          )}
          <button onClick={handleExport} className="secondary">Export to JSON</button>
        </div>
      </div>

      {/* Summary Section. Each card navigates to the matching page/filter. */}
      <div className="summary-grid">
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => goExams('all')} title="View all exams">
          <h3>{stats.total}</h3>
          <p>Total Exams</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b', cursor: 'pointer' }} onClick={() => goExams('draft')} title="View draft exams">
          <h3>{stats.draft}</h3>
          <p>Drafts</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #6366f1', cursor: 'pointer' }} onClick={() => goExams('scheduled')} title="View scheduled exams">
          <h3>{stats.scheduled}</h3>
          <p>Scheduled</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981', cursor: 'pointer' }} onClick={() => goExams('registration_open')} title="View open exams">
          <h3>{stats.open}</h3>
          <p>Open</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #64748b', cursor: 'pointer' }} onClick={() => goExams('completed')} title="View completed exams">
          <h3>{stats.completed}</h3>
          <p>Completed</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #0ea5e9', cursor: 'pointer' }} onClick={() => goGrades('all')} title="View all submissions">
          <h3>{resultStats.totalSubmissions}</h3>
          <p>Total Submissions</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981', cursor: 'pointer' }} onClick={() => goGrades('published')} title="View published results">
          <h3>{resultStats.published}</h3>
          <p>Published Results</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b', cursor: 'pointer' }} onClick={() => goGrades('unpublished')} title="View unpublished results">
          <h3>{resultStats.unpublished}</h3>
          <p>Unpublished Results</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #4f46e5', cursor: 'pointer' }} onClick={() => goGrades('all')} title="View student results">
          <h3>{resultStats.averageScore}</h3>
          <p>Average Score</p>
        </div>
      </div>

      <h3 style={{ marginTop: '40px', marginBottom: '18px' }}>Your Courses</h3>
      {teacherCourses.length === 0 ? (
        <div className="empty-state">
          <p>No courses yet. Create a course to get started.</p>
          {onCreateCourse && (
            <div className="empty-actions">
              <button onClick={onCreateCourse} className="success">+ Create Course</button>
            </div>
          )}
        </div>
      ) : (
        <div className="card-grid">
          {teacherCourses.map((course) => (
            <div
              key={course.id}
              className="course-card"
              style={{ cursor: 'pointer' }}
              onClick={() => goCourse(course.id)}
              title="View this course's exams"
            >
              <h4 style={{ margin: '0 0 8px 0' }}>{course.title}</h4>
              <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 15px 0' }}>{course.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#4f46e5' }}>
                  {course.studentIds ? course.studentIds.length : 0} Students Enrolled
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0ea5e9' }}>View exams →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Statistics — per-course breakdown for this teacher */}
      <h3 style={{ marginTop: '40px', marginBottom: '18px' }}>Course Statistics</h3>
      {courseStats.length === 0 ? (
        <div className="empty-state">
          <p>No course statistics yet. Create an exam to get started.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Exams</th>
                <th>Open</th>
                <th>Completed</th>
                <th>Submissions</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              {courseStats.map(cs => (
                <tr key={cs.courseId} style={{ cursor: 'pointer' }} onClick={() => goCourse(cs.courseId)} title="View this course's exams">
                  <td style={{ fontWeight: '600', color: 'var(--primary-deep)' }}>{cs.title}</td>
                  <td>{cs.examCount}</td>
                  <td>{cs.openCount}</td>
                  <td>{cs.completedCount}</td>
                  <td>{cs.submissions}</td>
                  <td>{cs.averageScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="section-head">
        <h3>Recent Exams</h3>
        <button onClick={() => goExams('all')} className="secondary btn-sm">View All</button>
      </div>

      {exams.length === 0 ? (
        <div className="empty-state">
          <p>You haven't created any exams yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Status</th>
                <th>Reg.</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.slice(0, 5).map(exam => (
                <tr key={exam.id}>
                  <td style={{ fontWeight: '600' }}>{exam.title}</td>
                  <td>{getCourseTitle(exam.courseId)}</td>
                  <td>
                    <span className={`status-badge status-${exam.status}`}>
                      {ExamService.formatStatus(exam.status)}
                    </span>
                  </td>
                  <td><strong>{exam.registeredCount || 0}</strong></td>
                  <td>
                    <div className="actions">
                      {exam.status !== 'completed' && (
                        <button onClick={() => handleEdit(exam)} className="btn-sm">
                          Edit
                        </button>
                      )}
                      <button onClick={() => handleDelete(exam.id)} className="danger btn-sm">
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default TeacherDashboard;
