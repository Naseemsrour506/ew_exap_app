import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';

function StudentExamsPage({ user, onBeginExam }) {
  const studentCourses = MockApiService.getCoursesByStudentId(user.id);
  const courseIds = studentCourses.map((course) => course.id);
  const exams = ExamService.getAvailableExamsForStudent(courseIds);

  const getCourseName = (courseId) => {
    const course = studentCourses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
  };

  return (
    <div className="page-card">
      <h2>Student Exams</h2>
      <p>Available exams for: {user.fullName}</p>

      {exams.length === 0 ? (
        <p>No available exams for registration right now.</p>
      ) : (
        <ul className="exam-list">
          {exams.map((exam) => (
            <li key={exam.id} className="exam-item">
              <div className="exam-header">
                <span className="exam-title">{exam.title}</span>
                <span style={{ fontSize: '0.8em', color: '#666', marginLeft: '10px' }}>
                  ({getCourseName(exam.courseId)})
                </span>
              </div>

              <p className="exam-description">{exam.description}</p>

              <div className="exam-meta">
                Questions: {exam.getQuestionsCount()} | 
                {exam.isFull() ? (
                  <span style={{ color: '#ff4444', marginLeft: '5px' }}> Exam Full</span>
                ) : (
                  <span> {exam.registeredCount}/{exam.maxStudents || '∞'} Students</span>
                )}
              </div>

              <button 
                onClick={() => onBeginExam(exam)}
                disabled={exam.isFull()}
                style={exam.isFull() ? { backgroundColor: '#ccc', cursor: 'not-allowed' } : {}}
              >
                {exam.isFull() ? 'Exam Full' : 'Begin Exam'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentExamsPage;