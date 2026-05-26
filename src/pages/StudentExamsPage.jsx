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
      <h2>Student Exams</h2>
      <p>Available exams for: <strong>{user?.fullName}</strong></p>

      {safeExams.length === 0 ? (
        <div style={{ padding: '40px', border: '1px dashed #ccc', borderRadius: '8px', textAlign: 'center', marginTop: '20px' }}>
          <p>No available exams for registration right now.</p>
        </div>
      ) : (
        <ul className="exam-list">
          {safeExams.map((exam) => (
            <li key={exam.id} className="exam-item" style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
              <div className="exam-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ margin: '0 0 5px 0' }}>{exam.title}</h4>
                  <div style={{ fontSize: '0.85em', color: '#666' }}>
                    Course: {getCourseName(exam.courseId)}
                  </div>
                </div>
                <span className={`status-badge status-${exam.status}`} style={{ 
                  padding: '4px 10px', 
                  borderRadius: '12px', 
                  fontSize: '0.75em', 
                  fontWeight: 'bold',
                  backgroundColor: exam.status === 'registration_open' ? '#dcfce7' : '#f1f5f9'
                }}>
                  {ExamService.formatStatus(exam.status)}
                </span>
              </div>

              <p className="exam-description" style={{ margin: '10px 0', fontSize: '0.9em' }}>{exam.description}</p>

              <div className="exam-meta" style={{ fontSize: '0.85em', marginBottom: '15px' }}>
                Questions: {exam.getQuestionsCount ? exam.getQuestionsCount() : 0} | 
                {exam.isFull && exam.isFull() ? (
                  <span style={{ color: '#ef4444', fontWeight: 'bold' }}> Exam Full</span>
                ) : (
                  <span> {exam.registeredCount || 0}/{exam.maxStudents || '∞'} Students</span>
                )}
              </div>

              {exam.status === 'registration_open' ? (
                <button 
                  onClick={() => onBeginExam(exam)}
                  disabled={exam.isFull && exam.isFull()}
                  style={{ 
                    backgroundColor: (exam.isFull && exam.isFull()) ? '#cbd5e1' : '#10b981',
                    cursor: (exam.isFull && exam.isFull()) ? 'not-allowed' : 'pointer'
                  }}
                >
                  {(exam.isFull && exam.isFull()) ? 'Exam Full' : 'Begin Exam'}
                </button>
              ) : (
                <button 
                  disabled 
                  style={{ backgroundColor: '#e2e8f0', color: '#64748b', cursor: 'not-allowed' }}
                >
                  Not Started Yet
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentExamsPage;
