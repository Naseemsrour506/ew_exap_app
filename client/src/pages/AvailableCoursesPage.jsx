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
      <div className="page-header">
        <div>
          <h2>Find &amp; Join Courses</h2>
          <p className="subtitle">Browse every course offered and join the ones you want to take.</p>
        </div>
        <div className="page-header-actions">
          <button onClick={onBack} className="secondary">Back to Dashboard</button>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="empty-state">
          <p>No courses are available yet.</p>
          <p style={{ fontSize: '0.9rem' }}>Please check back later once a teacher creates a course.</p>
        </div>
      ) : (
      <div className="card-grid">
        {courses.map((course) => (
          <div key={course.id} className="course-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '1.25rem', color: '#1e293b' }}>{course.title}</h4>
              <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '15px', minHeight: '40px' }}>{course.description}</p>
              <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '20px' }}>
                Teacher: <strong style={{ color: '#4f46e5' }}>{CourseService.getTeacherName(course.teacherId)}</strong>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
              {isEnrolled(course.id) ? (
                <button className="secondary btn-block" disabled>
                  ✓ Already Enrolled
                </button>
              ) : (
                <button
                  onClick={() => handleJoinCourse(course.id)}
                  disabled={isJoining}
                  className="btn-block"
                >
                  {isJoining ? 'Joining...' : 'Join Course'}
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

export default AvailableCoursesPage;
