import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import ResultService from '../services/ResultService';
import RegistrationService from '../services/RegistrationService';
import NotifyService from '../services/NotifyService';

function StudentExamsPage({ user, onBeginExam }) {
  const [exams, setExams] = useState([]);
  const [finishedExams, setFinishedExams] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentCourses = MockApiService.getCoursesByStudentId(user?.id) || [];
  const courseIds = studentCourses.map((course) => course.id);

  useEffect(() => {
    if (user && user.id) {
      loadExamsAndResults();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const loadExamsAndResults = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [availableExams, studentResults, studentRegistrations] = await Promise.all([
        ExamService.getAvailableExamsForStudent(courseIds),
        ResultService.getResultsByStudentId(user.id),
        RegistrationService.getRegistrationsByStudentId(user.id)
      ]);

      const finishedExamIds = studentResults.map(r => String(r.examId));
      
      // Filter out finished exams from available ones
      const filteredAvailable = availableExams.filter(e => !finishedExamIds.includes(String(e.id)));
      
      // Get the actual exam objects for the finished results
      const allExams = await ExamService.getAllExams();
      const finished = allExams.filter(e => finishedExamIds.includes(String(e.id)));

      setExams(filteredAvailable);
      setFinishedExams(finished);
      setRegistrations(studentRegistrations);
    } catch (err) {
      setError("Failed to load available exams. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (examId) => {
    try {
      await RegistrationService.registerForExam(user.id, examId);
      NotifyService.success("Successfully registered for the exam!");
      // Reload everything to get updated registration status and registeredCount
      await loadExamsAndResults();
    } catch (err) {
      NotifyService.error(err.message || "Failed to register for exam");
    }
  };

  const isRegistered = (examId) => {
    return RegistrationService.isStudentRegistered(registrations, examId);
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
      <button onClick={loadExamsAndResults} style={{marginTop: '10px'}}>Retry</button>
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
        <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center', marginBottom: '40px' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>No exams available for your courses at the moment.</p>
        </div>
      ) : (
        <div className="exam-grid" style={{ marginBottom: '60px' }}>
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
                    {isRegistered(exam.id) ? (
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
      )}

      {/* Finished Exams Section */}
      <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '40px' }}>
        <h2>Finished Exams</h2>
        <p style={{ color: '#64748b' }}>Exams you have already completed.</p>
      </div>

      {finishedExams.length === 0 ? (
        <div style={{ padding: '40px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center' }}>
          <p style={{ color: '#64748b' }}>You haven't finished any exams yet.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {finishedExams.map((exam) => (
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
      )}
    </div>
  );
}

export default StudentExamsPage;
