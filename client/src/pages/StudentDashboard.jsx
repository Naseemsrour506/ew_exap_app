import { useState, useEffect } from 'react';
import MockApiService from '../services/MockApiService';
import ExamService from '../services/ExamService';
import CourseService from '../services/CourseService';
import RegistrationService from '../services/RegistrationService';
import ResultService from '../services/ResultService';

function StudentDashboard({ user, onViewExams, onBrowseCourses }) {
  const [courses, setCourses] = useState([]);
  const [coursesWithExams, setCoursesWithExams] = useState([]);
  const [availableExams, setAvailableExams] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);

        // Fetch actual enrolled courses from server
        const enrolledCourses = await CourseService.getEnrolledCourses(user.id);
        const safeCourses = Array.isArray(enrolledCourses) ? enrolledCourses : [];
        setCourses(safeCourses);

        const courseIds = safeCourses.map(c => c.id);

        // Load exams, registrations and results together.
        // Available exams need enrolled courses; if there are none we skip that call.
        const [availableExamsData, registrationsData, resultsData] = await Promise.all([
          courseIds.length > 0
            ? ExamService.getAvailableExamsForStudent(courseIds)
            : Promise.resolve([]),
          RegistrationService.getRegistrationsByStudentId(user.id),
          ResultService.getResultsByStudentId(user.id),
        ]);

        const safeAvailableExams = Array.isArray(availableExamsData) ? availableExamsData : [];
        setAvailableExams(safeAvailableExams);
        setRegistrations(Array.isArray(registrationsData) ? registrationsData : []);
        setResults(Array.isArray(resultsData) ? resultsData : []);

        // Find which courses have at least one available exam
        const openCourseIds = safeAvailableExams.map(exam => exam.courseId);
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

  // Safe arrays so the stats never crash on unexpected (non-array) API data.
  const safeResults = Array.isArray(results) ? results : [];
  const publishedResults = safeResults.filter(r => r.published === true);

  // A student can have more than one result row for the same exam (e.g. a
  // duplicate submission), so "submitted exams" is the count of DISTINCT exams
  // that have a result, not the raw number of result rows.
  const submittedExamIds = [...new Set(safeResults.map(r => String(r.examId)))];

  // "Available" means exams the student can still take: available exams that
  // have not been submitted yet.
  const safeAvailableExams = Array.isArray(availableExams) ? availableExams : [];
  const availableToTake = safeAvailableExams.filter(
    e => !submittedExamIds.includes(String(e.id))
  );

  // Average grade is based on published results only. N/A when there are none.
  let averageGrade = 'N/A';
  if (publishedResults.length > 0) {
    const totalPercent = publishedResults.reduce((sum, r) => {
      const total = Number(r.totalQuestions);
      const score = Number(r.score);
      const percent = total > 0 ? (score / total) * 100 : 0;
      return sum + percent;
    }, 0);
    averageGrade = Math.round(totalPercent / publishedResults.length) + '%';
  }

  const stats = {
    enrolledCourses: courses.length,
    availableExams: availableToTake.length,
    registeredExams: registrations.length,
    submittedExams: submittedExamIds.length,
    publishedGrades: publishedResults.length,
  };

  return (
    <div className="page-card">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2>Student Dashboard</h2>
        <p style={{ color: '#64748b' }}>Welcome back, <strong>{user.fullName}</strong>! Here's an overview of your courses.</p>
      </div>

      {/* Statistics summary */}
      <div className="summary-grid">
        <div className="stat-card">
          <h3>{stats.enrolledCourses}</h3>
          <p>Enrolled Courses</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #6366f1' }}>
          <h3>{stats.availableExams}</h3>
          <p>Available Exams</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981' }}>
          <h3>{stats.registeredExams}</h3>
          <p>Registered Exams</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <h3>{stats.submittedExams}</h3>
          <p>Submitted Exams</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #64748b' }}>
          <h3>{stats.publishedGrades}</h3>
          <p>Published Grades</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #4f46e5' }}>
          <h3>{averageGrade}</h3>
          <p>Average Grade</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', marginTop: '40px' }}>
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
                  {hasOpenExam(course.id) ? 'Exams Available' : 'No Open Exams'}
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
