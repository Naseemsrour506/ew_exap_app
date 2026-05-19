import MockApiService from '../services/MockApiService';
import ExamService from '../services/ExamService';

function StudentDashboard({ user, onViewExams }) {
  const courses = MockApiService.getCoursesByStudentId(user.id);
  
  const hasOpenExam = (courseId) => {
    const exams = ExamService.getAvailableExamsForStudent([courseId]);
    return exams.length > 0;
  };

  return (
    <div className="page-card">
      <h2>Student Dashboard</h2>
      <p>Welcome, {user.fullName}</p>

      <h3>Your Courses</h3>

      {courses.length === 0 ? (
        <p>No courses found.</p>
      ) : (
        <ul>
          {courses.map((course) => (
            <li key={course.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{course.title}</strong>
                  <br />
                  {course.description}
                </div>
                {hasOpenExam(course.id) && (
                  <button 
                    onClick={onViewExams}
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    Go to Exams
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentDashboard;