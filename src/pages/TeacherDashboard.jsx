import MockApiService from '../services/MockApiService';

function TeacherDashboard({ user }) {
  const courses = MockApiService.getCoursesByTeacherId(user.id);

  return (
    <div className="page-card">
      <h2>Teacher Dashboard</h2>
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
              <br />
              Students count: {course.getStudentCount()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TeacherDashboard;