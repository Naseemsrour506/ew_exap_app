import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import NotifyService from '../services/NotifyService';
import ResultService from '../services/ResultService';
import CourseService from '../services/CourseService';

// Average score (as a percentage of score / totalQuestions) for a list of
// results. Returns 'N/A' when there are none and avoids division by zero.
function calcAveragePercent(resultsArr) {
  const safe = Array.isArray(resultsArr) ? resultsArr : [];
  if (safe.length === 0) return 'N/A';
  const totalPercent = safe.reduce((sum, r) => {
    const total = Number(r.totalQuestions);
    const score = Number(r.score);
    const percent = total > 0 ? (score / total) * 100 : 0;
    return sum + percent;
  }, 0);
  return Math.round(totalPercent / safe.length) + '%';
}

// Build per-course statistics from the teacher's own exams and results.
// Exams are grouped by courseId; the (real) course title is looked up from
// the fetched courses, falling back to "Course {id}" when unavailable.
function buildCourseStats(examsArr, resultsArr, coursesArr) {
  const safeExams = Array.isArray(examsArr) ? examsArr : [];
  const safeResults = Array.isArray(resultsArr) ? resultsArr : [];
  const safeCourses = Array.isArray(coursesArr) ? coursesArr : [];

  const titleById = {};
  safeCourses.forEach(c => { titleById[String(c.id)] = c.title; });

  const groups = {};
  safeExams.forEach(e => {
    const cid = String(e.courseId);
    if (!groups[cid]) groups[cid] = [];
    groups[cid].push(e);
  });

  return Object.keys(groups).map(cid => {
    const courseExams = groups[cid];
    const examIds = new Set(courseExams.map(e => String(e.id)));
    const courseResults = safeResults.filter(r => examIds.has(String(r.examId)));
    return {
      courseId: cid,
      title: titleById[cid] || `Course ${cid}`,
      examCount: courseExams.length,
      openCount: courseExams.filter(e => e.status === 'registration_open').length,
      completedCount: courseExams.filter(e => e.status === 'completed').length,
      submissions: courseResults.length,
      averageScore: calcAveragePercent(courseResults),
    };
  });
}

function TeacherDashboard({ user, onViewExams, onViewGrades }) {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);

  const [selectedCourse, setSelectedCourse] = useState(null);

  // Small guards so clicking a card is a no-op if the nav callback is missing.
  const goExams = (status) => { if (onViewExams) onViewExams(status); };
  const goGrades = (published) => { if (onViewGrades) onViewGrades(published); };

  useEffect(() => {
    if (user && user.id) {
      loadExams();
    } else {
      setIsLoading(false);
      setError("User information missing.");
    }
  }, [user]);

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Load exams, results and courses together so the stats stay in sync.
      // All three are scoped to the logged-in teacher.
      const [examsData, resultsData, coursesData] = await Promise.all([
        ExamService.getExamsByTeacherId(user.id),
        ResultService.getResultsByTeacherId(user.id),
        CourseService.getCoursesByTeacherId(user.id),
      ]);
      setExams(Array.isArray(examsData) ? examsData : []);
      setResults(Array.isArray(resultsData) ? resultsData : []);
      setTeacherCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (err) {
      setError("Failed to load exams. Please make sure the backend server is running on port 3001.");
      console.error("TeacherDashboard loadExams error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (examId, newStatus) => {
    try {
      await ExamService.changeExamStatus(examId, newStatus);
      NotifyService.success(`Exam status updated to ${ExamService.formatStatus(newStatus)}`);
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to update status");
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await ExamService.deleteExam(examId);
        NotifyService.success("Exam deleted successfully");
        await loadExams();
      } catch (err) {
        NotifyService.error("Failed to delete exam");
      }
    }
  };

  const handleEdit = (exam) => {
    setEditingExam({ ...exam });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await ExamService.updateExam(editingExam.id, editingExam);
      NotifyService.success("Exam updated successfully");
      setEditingExam(null);
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to update exam");
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exams, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "my_exams.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    NotifyService.info("Exams exported to JSON");
  };

  const getCourseTitle = (courseId) => {
    try {
      const allCourses = MockApiService.getCourses();
      const course = allCourses.find(c => String(c.id) === String(courseId));
      return course ? course.title : `Course ${courseId}`;
    } catch (e) {
      return `Course ${courseId}`;
    }
  };

  const getStudentNames = (studentIds) => {
    if (!studentIds || !Array.isArray(studentIds)) return [];
    return studentIds.map(id => {
      const student = MockApiService.findUserById(id);
      return student ? student.fullName : `Unknown Student (${id})`;
    });
  };

  if (!user) return <div className="page-card"><p>Access Denied. Please login.</p></div>;
  if (isLoading) return <div className="page-card"><p>Loading dashboard...</p></div>;
  if (error) return (
    <div className="page-card">
      <p style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

  // Safe arrays so the stats never crash on unexpected (non-array) API data.
  const safeExams = Array.isArray(exams) ? exams : [];
  const safeResults = Array.isArray(results) ? results : [];

  // Exam status counts (already scoped to this teacher's exams).
  const stats = {
    total: safeExams.length,
    draft: safeExams.filter(e => e.status === 'draft').length,
    scheduled: safeExams.filter(e => e.status === 'scheduled').length,
    open: safeExams.filter(e => e.status === 'registration_open').length,
    completed: safeExams.filter(e => e.status === 'completed').length,
  };

  // Result-based statistics (already scoped to this teacher's results).
  const publishedResults = safeResults.filter(r => r.published === true);
  const unpublishedResults = safeResults.filter(r => r.published !== true);

  const resultStats = {
    totalSubmissions: safeResults.length,
    published: publishedResults.length,
    unpublished: unpublishedResults.length,
    averageScore: calcAveragePercent(safeResults),
  };

  // Per-course statistics for this teacher, from real exams/results/courses.
  const courseStats = buildCourseStats(safeExams, safeResults, teacherCourses);

  const courses = MockApiService.getCoursesByTeacherId(user.id) || [];

  return (
    <div className="page-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2>Teacher Dashboard</h2>
          <p style={{ color: '#64748b' }}>Welcome back, <strong>{user.fullName}</strong></p>
        </div>
        <button onClick={handleExport} className="secondary">Export to JSON</button>
      </div>

      {/* Summary Section. Each card navigates to the matching page/filter. */}
      <div className="summary-grid">
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => goExams('all')} title="View all exams">
          <h3>{stats.total}</h3>
          <p>Total Exams</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b', cursor: 'pointer' }} onClick={() => goExams('draft')} title="View draft exams">
          <h3>{stats.draft}</h3>
          <p>Drafts</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #6366f1', cursor: 'pointer' }} onClick={() => goExams('scheduled')} title="View scheduled exams">
          <h3>{stats.scheduled}</h3>
          <p>Scheduled</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981', cursor: 'pointer' }} onClick={() => goExams('registration_open')} title="View open exams">
          <h3>{stats.open}</h3>
          <p>Open</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #64748b', cursor: 'pointer' }} onClick={() => goExams('completed')} title="View completed exams">
          <h3>{stats.completed}</h3>
          <p>Completed</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #0ea5e9', cursor: 'pointer' }} onClick={() => goGrades('all')} title="View all submissions">
          <h3>{resultStats.totalSubmissions}</h3>
          <p>Total Submissions</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #10b981', cursor: 'pointer' }} onClick={() => goGrades('published')} title="View published results">
          <h3>{resultStats.published}</h3>
          <p>Published Results</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f59e0b', cursor: 'pointer' }} onClick={() => goGrades('unpublished')} title="View unpublished results">
          <h3>{resultStats.unpublished}</h3>
          <p>Unpublished Results</p>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #4f46e5', cursor: 'pointer' }} onClick={() => goGrades('all')} title="View student results">
          <h3>{resultStats.averageScore}</h3>
          <p>Average Score</p>
        </div>
      </div>

      {/* Course Statistics — per-course breakdown for this teacher */}
      <h3 style={{ marginTop: '40px' }}>Course Statistics</h3>
      {courseStats.length === 0 ? (
        <p style={{ padding: '30px', background: '#f8fafc', borderRadius: '16px', textAlign: 'center', color: '#64748b' }}>
          No course statistics yet. Create an exam to get started.
        </p>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Exams</th>
                <th>Open</th>
                <th>Completed</th>
                <th>Submissions</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              {courseStats.map(cs => (
                <tr key={cs.courseId}>
                  <td style={{ fontWeight: '600' }}>{cs.title}</td>
                  <td>{cs.examCount}</td>
                  <td>{cs.openCount}</td>
                  <td>{cs.completedCount}</td>
                  <td>{cs.submissions}</td>
                  <td>{cs.averageScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>Recent Exams</h3>
        <button onClick={() => goExams('all')} className="secondary" style={{ fontSize: '0.8rem' }}>View All</button>
      </div>

      {exams.length === 0 ? (
        <p style={{ padding: '40px', background: '#f8fafc', borderRadius: '16px', textAlign: 'center', color: '#64748b' }}>
          You haven't created any exams yet.
        </p>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Status</th>
                <th>Reg.</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.slice(0, 5).map(exam => (
                <tr key={exam.id}>
                  <td style={{ fontWeight: '600' }}>{exam.title}</td>
                  <td>{getCourseTitle(exam.courseId)}</td>
                  <td>
                    <span className={`status-badge status-${exam.status}`}>
                      {ExamService.formatStatus(exam.status)}
                    </span>
                  </td>
                  <td><strong>{exam.registeredCount || 0}</strong></td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {exam.status !== 'completed' && (
                        <button 
                          onClick={() => handleEdit(exam)}
                          style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: '#3b82f6' }}
                        >
                          Edit
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(exam.id)}
                        className="danger"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 style={{ marginTop: '40px' }}>Your Courses</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {courses.map((course) => (
          <div 
            key={course.id} 
            className="course-card" 
            onClick={() => setSelectedCourse(course)}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <h4 style={{ margin: '0 0 8px 0' }}>{course.title}</h4>
            <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 15px 0' }}>{course.description}</p>
            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#4f46e5' }}>
              {course.studentIds ? course.studentIds.length : 0} Students Enrolled
            </div>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '10px' }}>Click to view student names</p>
          </div>
        ))}
      </div>

      {/* Student List Modal */}
      {selectedCourse && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="page-card" style={{ width: '90%', maxWidth: '500px', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>Students in {selectedCourse.title}</h3>
              <button onClick={() => setSelectedCourse(null)} className="secondary" style={{ padding: '4px 8px' }}>X</button>
            </div>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {getStudentNames(selectedCourse.studentIds).map((name, i) => (
                <li key={i} style={{ padding: '10px', borderBottom: '1px solid #f1f5f9', color: '#1e293b' }}>
                  {name}
                </li>
              ))}
              {(!selectedCourse.studentIds || selectedCourse.studentIds.length === 0) && (
                <li style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>No students enrolled in this course.</li>
              )}
            </ul>
            <div style={{ textAlign: 'right', marginTop: '20px' }}>
              <button onClick={() => setSelectedCourse(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;
