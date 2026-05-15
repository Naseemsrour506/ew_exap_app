import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';

function StudentExamsPage({ user }) {
  const studentCourses = MockApiService.getCoursesByStudentId(user.id);
  const courseIds = studentCourses.map((course) => course.id);
  const exams = ExamService.getExamsByCourseIds(courseIds);

  return (
    <div className="page-card">
      <h2>Student Exams</h2>
      <p>Available exams for: {user.fullName}</p>

      {exams.length === 0 ? (
        <p>No available exams found.</p>
      ) : (
        <ul>
          {exams.map((exam) => (
            <li key={exam.id}>
              <strong>{exam.title}</strong>
              <br />
              {exam.description}
              <br />
              Status: <strong>{exam.status}</strong>
              <br />
              Questions: {exam.getQuestionsCount()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentExamsPage;