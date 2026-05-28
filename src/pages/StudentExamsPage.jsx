import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';

function StudentExamsPage({ user, onBeginExam }) {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentCourses = MockApiService.getCoursesByStudentId(user?.id) || [];
  const courseIds = studentCourses.map((course) => course.id);

  useEffect(() => {
    if (user && user.id) {
      loadExams();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const availableExams = await ExamService.getAvailableExamsForStudent(courseIds);
      setExams(Array.isArray(availableExams) ? availableExams : []);
    } catch (err) {
      setError("Failed to load available exams. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getCourseName = (courseId) => {
    try {
      const course = studentCourses.find(c => String(c.id) === String(courseId));
      return course ? course.title : 'Unknown Course';
    } catch (e) {
      return 'Unknown Course';
    }
  };

  if (isLoading) return <div className="page-card"><p>Loading available exams...</p></div>;
  if (error) return (
    <div className="page-card">
      <p style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

  const safeExams = Array.isArray(exams) ? exams : [];

  return (
    <div className="page-card">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2>Available Exams</h2>
        <p style={{ color: '#64748b' }}>Check your upcoming exams and registration status.</p>
      </div>

      {safeExams.length === 0 ? (
        <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>No exams available for your courses at the moment.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {safeExams.map((exam) => (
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
                  <span>Questions: <strong>{exam.getQuestionsCount ? exam.getQuestionsCount() : 0}</strong></span>
                  <span style={{ margin: '0 8px' }}>|</span>
                  {exam.isFull && exam.isFull() ? (
                    <span style={{ color: '#ef4444', fontWeight: '700' }}>FULL</span>
                  ) : (
                    <span>Reg: <strong>{exam.registeredCount || 0}/{exam.maxStudents || '∞'}</strong></span>
                  )}
                </div>

                {exam.status === 'registration_open' ? (
                  <button 
                    onClick={() => onBeginExam(exam)}
                    disabled={exam.isFull && exam.isFull()}
                    style={{ 
                      backgroundColor: (exam.isFull && exam.isFull()) ? '#cbd5e1' : '#10b981',
                      padding: '8px 20px'
                    }}
                  >
                    {(exam.isFull && exam.isFull()) ? 'Exam Full' : 'Begin Exam'}
                  </button>
                ) : (
                  <button 
                    disabled 
                    className="secondary"
                    style={{ padding: '8px 20px', opacity: 0.6 }}
                  >
                    Not Started
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentExamsPage;
