import { useState, useEffect } from 'react';
import MockApiService from '../services/MockApiService';
import ExamService from '../services/ExamService';
import CourseService from '../services/CourseService';

function StudentDashboard({ user, onViewExams, onBrowseCourses }) {
  const [courses, setCourses] = useState([]);
  const [coursesWithExams, setCoursesWithExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        
        // Fetch actual enrolled courses from server
        const enrolledCourses = await CourseService.getEnrolledCourses(user.id);
        setCourses(enrolledCourses);

        const courseIds = enrolledCourses.map(c => c.id);
        if (courseIds.length === 0) {
          setCoursesWithExams([]);
          return;
        }
        const availableExams = await ExamService.getAvailableExamsForStudent(courseIds);
        
        // Find which courses have at least one available exam
        const openCourseIds = availableExams.map(exam => exam.courseId);
        setCoursesWithExams([...new Set(openCourseIds)]);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadData();
  }, [user.id]);

  const hasOpenExam = (courseId) => {
    return coursesWithExams.some(id => String(id) === String(courseId));
  };

  if (isLoading) return <div className="page-card"><p>Loading dashboard...</p></div>;

  return (
    <div className="page-card">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2>Student Dashboard</h2>
        <p style={{ color: '#64748b' }}>Welcome back, <strong>{user.fullName}</strong>! Here's an overview of your courses.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>Your Enrolled Courses</h3>
        <button onClick={onBrowseCourses} className="secondary" style={{ fontSize: '0.85rem' }}>+ Browse Courses</button>
      </div>

      {courses.length === 0 ? (
        <div style={{ padding: '60px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center', color: '#64748b', border: '2px dashed #e2e8f0' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '20px' }}>You are not enrolled in any courses yet.</p>
          <button onClick={onBrowseCourses} style={{ padding: '10px 25px' }}>Browse Available Courses</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {courses.map((course) => (
            <div key={course.id} className="course-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{course.title}</h4>
                <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 20px 0' }}>{course.description}</p>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '15px', marginTop: 'auto' }}>
                <span style={{ fontSize: '0.8rem', color: '#4f46e5', fontWeight: '700' }}>
                  {hasOpenExam(course.id) ? '● Exams Available' : 'No Open Exams'}
                </span>
                {hasOpenExam(course.id) && (
                  <button 
                    onClick={onViewExams}
                    style={{ padding: '6px 16px', fontSize: '0.8rem' }}
                  >
                    Go to Exams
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

export default StudentDashboard;
