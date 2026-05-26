import { useState, useEffect } from 'react';
import MockApiService from '../services/MockApiService';
import ExamService from '../services/ExamService';

function StudentDashboard({ user, onViewExams }) {
  const [coursesWithExams, setCoursesWithExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const courses = MockApiService.getCoursesByStudentId(user.id);

  useEffect(() => {
    async function checkExams() {
      try {
        setIsLoading(true);
        const courseIds = courses.map(c => c.id);
        const availableExams = await ExamService.getAvailableExamsForStudent(courseIds);
        
        // Find which courses have at least one available exam
        const openCourseIds = availableExams.map(exam => exam.courseId);
        setCoursesWithExams([...new Set(openCourseIds)]);
      } catch (err) {
        console.error("Error checking for exams:", err);
      } finally {
        setIsLoading(false);
      }
    }
    
    if (courses.length > 0) {
      checkExams();
    } else {
      setIsLoading(false);
    }
  }, [user.id]);

  const hasOpenExam = (courseId) => {
    return coursesWithExams.includes(courseId);
  };

  if (isLoading) return <div className="page-card"><p>Loading dashboard...</p></div>;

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
