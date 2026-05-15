import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';

function StudentExamsPage({ user }) {
  const studentCourses = MockApiService.getCoursesByStudentId(user.id);
  const courseIds = studentCourses.map((course) => course.id);
  const exams = ExamService.getAvailableExamsForStudent(courseIds);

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
              </div>

              <p className="exam-description">{exam.description}</p>

              <div className="exam-meta">
                Questions: {exam.getQuestionsCount()}
              </div>

              <button>
                Register to Exam
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentExamsPage;