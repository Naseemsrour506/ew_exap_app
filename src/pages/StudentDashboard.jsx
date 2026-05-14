import MockApiService from '../services/MockApiService';

function StudentDashboard({ user }) {
  const courses = MockApiService.getCoursesByStudentId(user.id);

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
              <strong>{course.title}</strong>
              <br />
              {course.description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentDashboard;