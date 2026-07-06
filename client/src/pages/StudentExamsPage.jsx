import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import ResultService from '../services/ResultService';
import RegistrationService from '../services/RegistrationService';
import NotifyService from '../services/NotifyService';
import CourseService from '../services/CourseService';

function StudentExamsPage({ user, onBeginExam, initialStatusFilter })
{
  // רשימת המבחנים שהסטודנט יכול לראות ולהירשם אליהם / להתחיל אותם
  const [exams, setExams] = useState([]);

  // Filters: search by title, by course, and by status.
  // statusFilter can be pre-set from the Student Dashboard stat cards
  // ('all' | 'available' | 'registered' | 'completed').
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter || 'all');

  useEffect(() => {
    setStatusFilter(initialStatusFilter || 'all');
  }, [initialStatusFilter]);

  // רשימת המבחנים שהסטודנט כבר סיים
  const [finishedExams, setFinishedExams] = useState([]);

  // מזהי המבחנים שהסטודנט כבר הגיש (פורסמו או לא)
  // לפי זה נחליף את כפתור Begin Exam בתווית Submitted
  const [submittedExamIds, setSubmittedExamIds] = useState([]);

  // רשימת ההרשמות של הסטודנט למבחנים
  // לפי זה נדע אם להציג Register או ✓ Registered
  const [registrations, setRegistrations] = useState([]);

  // רשימת הקורסים של הסטודנט
  const [studentCourses, setStudentCourses] = useState([]);

  // משתנה שאומר אם הדף עדיין טוען נתונים
  const [isLoading, setIsLoading] = useState(true);

  // משתנה לשמירת הודעת שגיאה במקרה שהטעינה נכשלת
  const [error, setError] = useState(null);

  useEffect(() => {
    // רק אם יש משתמש מחובר ויש לו id נטען את המבחנים, התוצאות וההרשמות שלו
    if (user && user.id) {
      loadExamsAndResults();
    } else {
      // אם אין משתמש, אין מה לטעון ולכן מכבים את מצב הטעינה
      setIsLoading(false);
    }
  }, [user]);

  const loadExamsAndResults = async () => {
    try {
      // מתחילים טעינה מחדש
      setIsLoading(true);

      // מנקים שגיאה ישנה אם הייתה
      setError(null);
      
      // מביאים את הקורסים של הסטודנט מהשרת כדי לוודא שזה מעודכן
      const courses = await CourseService.getEnrolledCourses(user.id);
      setStudentCourses(courses);
      const courseIds = courses.map(c => c.id);

      // מריצים שלוש קריאות במקביל:
      // 1. מבחנים זמינים לפי הקורסים של הסטודנט
      // 2. תוצאות של הסטודנט כדי לדעת מה הוא כבר סיים
      // 3. הרשמות של הסטודנט כדי לדעת לאיזה מבחנים הוא כבר נרשם
      const [availableExams, studentResults, studentRegistrations] = await Promise.all([
        ExamService.getAvailableExamsForStudent(courseIds),
        ResultService.getResultsByStudentId(user.id),
        RegistrationService.getRegistrationsByStudentId(user.id)
      ]);

      // מתוך התוצאות של הסטודנט לוקחים רק את מזהי המבחנים שהוא כבר סיים
      // אם יש לסטודנט תוצאה במבחן מסוים, זה אומר שהוא כבר סיים את המבחן
      // String עוזר לנו להשוות נכון גם אם id אחד הוא מספר והשני הוא טקסט
      const finishedExamIds = studentResults.map(r => String(r.examId));

      // שומרים ב-state את מזהי המבחנים שהוגשו כדי לחסום Begin Exam ברינדור
      setSubmittedExamIds(finishedExamIds);

      // מסננים מתוך המבחנים הזמינים את המבחנים שהסטודנט כבר סיים
      // כלומר נשאיר רק מבחנים שהוא עדיין לא סיים
      const filteredAvailable = availableExams.filter(
        e => !finishedExamIds.includes(String(e.id))
      );
      
      // מביאים את כל המבחנים במערכת
      // צריך את זה כדי למצוא את אובייקטי המבחנים שהסטודנט כבר סיים
      // כי מבחן שסיים אולי כבר לא נמצא ברשימת availableExams
      const allExams = await ExamService.getAllExams();

      // מתוך כל המבחנים במערכת שומרים רק את אלה שהסטודנט כבר סיים
      const finished = allExams.filter(
        e => finishedExamIds.includes(String(e.id))
      );

      // שומרים ב-state את המבחנים הזמינים להצגה בדף
      setExams(filteredAvailable);

      // שומרים ב-state את המבחנים שהסטודנט כבר סיים
      setFinishedExams(finished);

      // שומרים ב-state את ההרשמות של הסטודנט
      // זה חשוב כדי לדעת אם להציג Register או ✓ Registered
      setRegistrations(studentRegistrations);
    } catch (err) {
      // אם אחת הקריאות נכשלה, נשמור הודעת שגיאה למשתמש
      setError("Failed to load available exams. Please try again later.");

      // מדפיסים את השגיאה האמיתית ל-console בשביל debugging
      console.error(err);
    } finally {
      // בסוף, גם אם הצליח וגם אם נכשל, מכבים loading
      setIsLoading(false);
    }
  };

  const isRegistered = (examId) => {
    return (registrations || []).some(r => String(r.examId) === String(examId));
  };

  const isSubmitted = (examId) => {
    return (submittedExamIds || []).some(id => String(id) === String(examId));
  };

const handleRegister = async (examId) => {
  try {
    // שולחים בקשת הרשמה למבחן לפי:
    // user.id = מזהה הסטודנט המחובר
    // examId = מזהה המבחן שאליו הסטודנט רוצה להירשם
    await RegistrationService.registerForExam(user.id, examId);

    // אם ההרשמה הצליחה, מציגים הודעת הצלחה למשתמש
    NotifyService.success("Successfully registered for the exam!");

    // אחרי ההרשמה טוענים מחדש את המבחנים, התוצאות וההרשמות
    // כדי שהדף יתעדכן ויציג:
    // Register -> ✓ Registered
    // וגם כדי לעדכן דברים כמו registeredCount אם קיים
    await loadExamsAndResults();
  } catch (err) {
    // אם ההרשמה נכשלה, מציגים הודעת שגיאה למשתמש
    // אם יש הודעה ספציפית מהשגיאה נציג אותה,
    // אחרת נציג הודעה כללית
    NotifyService.error(err.message || "Failed to register for exam");
  }
};

const getCourseName = (courseId) => {
    try {
    // מחפשים בתוך הקורסים של הסטודנט את הקורס שהמזהה שלו שווה ל-מזהה הקורס שקיבלנו
    // משתמשים בסטרינג כדי שההשוואה תעבוד גם אם מזהה  אחד הוא מספר והשני הוא טקסט
      const course = studentCourses.find(c => String(c.id) === String(courseId));

    // אם מצאנו קורס מתאים, נחזיר את שם/כותרת הקורס
    // אם לא מצאנו, נחזיר טקסט ברירת מחדל
      return course ? course.title : 'Unknown Course';
    }
     catch (e) {
          // אם הייתה בעיה כלשהי בחיפוש, נחזיר טקסט ברירת מחדל כדי שהדף לא יקרוס

      return 'Unknown Course';
    }
  };

  if (isLoading) return <div className="page-card"><p>Loading available exams...</p></div>;
  if (error) return (
    <div className="page-card">
      <p style={{color: 'red'}}>{error}</p>
      <button onClick={loadExamsAndResults} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );
// מוודאים ש-exams הוא באמת מערך לפני שמשתמשים בו
// אם exams הוא מערך, נשמור אותו כמו שהוא
// אם exams הוא null / undefined / משהו אחר, נשתמש במערך ריק כדי למנוע קריסה

  const safeExams = Array.isArray(exams) ? exams : [];
  const safeFinished = Array.isArray(finishedExams) ? finishedExams : [];

  // Course dropdown options: only the courses the student is enrolled in.
  const courseOptions = (Array.isArray(studentCourses) ? studentCourses : []).map(c => ({
    id: String(c.id),
    title: c.title,
  }));

  // Shared search + course matchers used by both lists.
  const matchesText = (exam) => (exam.title || '').toLowerCase().includes(searchTerm.toLowerCase());
  const matchesCourse = (exam) => courseFilter === 'all' || String(exam.courseId) === String(courseFilter);

  // The status filter decides which section(s) appear.
  const showAvailableSection = statusFilter === 'all' || statusFilter === 'available' || statusFilter === 'registered';
  const showFinishedSection = statusFilter === 'all' || statusFilter === 'completed';

  // 'registered' narrows the available list to exams the student is registered for.
  const visibleAvailable = safeExams.filter(
    (exam) => matchesText(exam) && matchesCourse(exam) &&
      (statusFilter !== 'registered' || isRegistered(exam.id))
  );
  const visibleFinished = safeFinished.filter(
    (exam) => matchesText(exam) && matchesCourse(exam)
  );

  return (
    <div className="page-card">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2>Available Exams</h2>
        <p style={{ color: '#64748b' }}>Check your upcoming exams and registration status.</p>
      </div>

      {/* Filters: search + course + status, all applied together. */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ width: '200px' }}>
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="all">All Courses</option>
            {courseOptions.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </div>
        <div style={{ width: '200px' }}>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Exams</option>
            <option value="available">Available</option>
            <option value="registered">Registered</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {showAvailableSection && (visibleAvailable.length === 0 ? (
        <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center', marginBottom: '40px' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>No exams match your filters.</p>
        </div>
      ) : (
        <div className="exam-grid" style={{ marginBottom: '60px' }}>
          {visibleAvailable.map((exam) => (
            <div key={exam.id} className="exam-item">
              <div className="exam-header">
                <div>
                  <h4 className="exam-title">{exam.title}</h4>
                  <div className="exam-meta">
                    <span>Course: <strong>{getCourseName(exam.courseId)}</strong></span>
                  </div>
                </div>
                <span className={`status-badge status-${exam.status}`}>
                  {ExamService.formatStatus(exam.status)}
                </span>
              </div>

              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '20px 0' }}>{exam.description}</p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: 'auto' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  <span>Questions: <strong>{exam.questions ? exam.questions.length : 0}</strong></span>
                  <span style={{ margin: '0 8px' }}>|</span>
                  {exam.isFull && exam.isFull() ? (
                    <span style={{ color: '#ef4444', fontWeight: '700' }}>FULL</span>
                  ) : (
                    <span>Reg: <strong>{exam.registeredCount || 0}/{exam.maxStudents || '∞'}</strong></span>
                  )}
                </div>

                {exam.status === 'registration_open' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {isSubmitted(exam.id) ? (
                      <span style={{ color: '#10b981', fontWeight: '600', fontSize: '0.9rem' }}>Already submitted</span>
                    ) : isRegistered(exam.id) ? (
                      <>
                        <span style={{ color: '#10b981', fontWeight: '600', fontSize: '0.9rem' }}>✓ Registered</span>
                        <button
                          onClick={() => onBeginExam(exam)}
                          style={{
                            backgroundColor: '#10b981',
                            padding: '8px 20px'
                          }}
                        >
                          Begin Exam
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => handleRegister(exam.id)}
                        disabled={exam.isFull && exam.isFull()}
                        style={{ 
                          backgroundColor: (exam.isFull && exam.isFull()) ? '#cbd5e1' : '#6366f1',
                          padding: '8px 20px'
                        }}
                      >
                        {(exam.isFull && exam.isFull()) ? 'Exam Full' : 'Register'}
                      </button>
                    )}
                  </div>
                ) : (
                  <button 
                    disabled 
                    className="secondary"
                    style={{ padding: '8px 20px', opacity: 0.6 }}
                  >
                    Scheduled
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Finished Exams Section */}
      {showFinishedSection && (
      <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '40px' }}>
        <h2>Finished Exams</h2>
        <p style={{ color: '#64748b' }}>Exams you have already completed.</p>
      </div>
      )}

      {showFinishedSection && (visibleFinished.length === 0 ? (
        <div style={{ padding: '40px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center' }}>
          <p style={{ color: '#64748b' }}>{statusFilter === 'all' ? "You haven't finished any exams yet." : 'No exams match your filters.'}</p>
        </div>
      ) : (
        <div className="exam-grid">
          {visibleFinished.map((exam) => (
            <div key={exam.id} className="exam-item" style={{ opacity: 0.8 }}>
              <div className="exam-header">
                <div>
                  <h4 className="exam-title">{exam.title}</h4>
                  <div className="exam-meta">
                    <span>Course: <strong>{getCourseName(exam.courseId)}</strong></span>
                  </div>
                </div>
                <span className="status-badge status-completed">Completed</span>
              </div>
              <p style={{ color: '#64748b', fontSize: '0.95rem', margin: '20px 0' }}>{exam.description}</p>
              <div style={{ display: 'flex', justifyContent: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: 'auto' }}>
                <span style={{ color: '#10b981', fontWeight: '600' }}>Submitted</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default StudentExamsPage;
