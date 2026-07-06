import { useState, useEffect } from 'react';
import CourseService from '../services/CourseService';
import NotifyService from '../services/NotifyService';

function AvailableCoursesPage({ user, onBack, onCourseJoined }) {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setIsLoading(true);
      const data = await CourseService.getAllCourses();
      setCourses(data);
    } catch (err) {
      NotifyService.error("Failed to load courses.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinCourse = async (courseId) => {
    try {
      setIsJoining(true);
      const success = await CourseService.joinCourse(user.id, courseId);
      if (success) {
        NotifyService.success("You have successfully joined the course!");
        await loadCourses();
        onCourseJoined(); // Trigger a state update in App.jsx
      } else {
        NotifyService.error("Failed to join course. You might already be enrolled.");
      }
    } catch (err) {
      NotifyService.error("Error joining course.");
    } finally {
      setIsJoining(false);
    }
  };

  // Enrollment is decided ONLY by the authoritative backend course.studentIds.
  // We must NOT fall back to user.courses here: that client-side field can be
  // stale, so joining one course could wrongly mark other courses as enrolled.
  const isEnrolled = (courseId) => {
    const course = courses.find(c => String(c.id) === String(courseId));
    return !!(course && Array.isArray(course.studentIds) &&
      course.studentIds.some(id => String(id) === String(user.id)));
  };

  if (isLoading) return <div className="page-card"><p>Loading available courses...</p></div>;

  return (
    <div className="page-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h2>Find &amp; Join Courses</h2>
          <p style={{ color: '#64748b' }}>Browse every course offered and join the ones you want to take.</p>
        </div>
        <button onClick={onBack} className="secondary">Back to Dashboard</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
        {courses.map((course) => (
          <div key={course.id} className="course-card" style={{ display: 'flex', flexDirection: 'column', padding: '25px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '1.25rem', color: '#1e293b' }}>{course.title}</h4>
              <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '15px', minHeight: '40px' }}>{course.description}</p>
              <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '20px' }}>
                Teacher: <strong style={{ color: '#4f46e5' }}>{CourseService.getTeacherName(course.teacherId)}</strong>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
              {isEnrolled(course.id) ? (
                <button disabled style={{ width: '100%', backgroundColor: '#f1f5f9', color: '#94a3b8', cursor: 'default' }}>
                  Already Enrolled
                </button>
              ) : (
                <button 
                  onClick={() => handleJoinCourse(course.id)} 
                  disabled={isJoining}
                  style={{ width: '100%', backgroundColor: '#6366f1' }}
                >
                  {isJoining ? 'Joining...' : 'Join Course'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AvailableCoursesPage;
