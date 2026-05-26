import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import NotifyService from '../services/NotifyService';

function TeacherDashboard({ user }) {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);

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
      const data = await ExamService.getExamsByTeacherId(user.id);
      if (Array.isArray(data)) {
        setExams(data);
      } else {
        setExams([]);
        console.warn("Exams data is not an array:", data);
      }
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

  const getCourseTitle = (courseId) => {
    try {
      const allCourses = MockApiService.getCourses();
      const course = allCourses.find(c => String(c.id) === String(courseId));
      return course ? course.title : `Course ${courseId}`;
    } catch (e) {
      return `Course ${courseId}`;
    }
  };

  if (!user) return <div className="page-card"><p>Access Denied. Please login.</p></div>;
  if (isLoading) return <div className="page-card"><p>Loading dashboard...</p></div>;
  if (error) return (
    <div className="page-card">
      <p className="error-message" style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

  // Stats calculation after loading check
  const safeExams = Array.isArray(exams) ? exams : [];
  const stats = {
    total: safeExams.length,
    draft: safeExams.filter(e => e.status === 'draft').length,
    open: safeExams.filter(e => e.status === 'registration_open').length,
    completed: safeExams.filter(e => e.status === 'completed').length,
  };

  const courses = MockApiService.getCoursesByTeacherId(user.id) || [];

  return (
    <div className="page-card">
      {editingExam ? (
        <div className="edit-form">
          <h2>Edit Exam: {editingExam.title}</h2>
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label>Title</label>
              <input 
                type="text" 
                value={editingExam.title || ''} 
                onChange={(e) => setEditingExam({...editingExam, title: e.target.value})}
                required 
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Date</label>
                <input 
                  type="date" 
                  value={editingExam.date || ''} 
                  onChange={(e) => setEditingExam({...editingExam, date: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Duration (mins)</label>
                <input 
                  type="number" 
                  value={editingExam.duration || ''} 
                  onChange={(e) => setEditingExam({...editingExam, duration: e.target.value})}
                  required 
                />
              </div>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input 
                type="text" 
                value={editingExam.location || ''} 
                onChange={(e) => setEditingExam({...editingExam, location: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select 
                value={editingExam.status || 'draft'} 
                onChange={(e) => setEditingExam({...editingExam, status: e.target.value})}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="registration_open">Open</option>
                <option value="registration_closed">Closed</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea 
                value={editingExam.description || ''} 
                onChange={(e) => setEditingExam({...editingExam, description: e.target.value})}
                required 
                style={{ width: '100%', minHeight: '80px', padding: '8px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" style={{ backgroundColor: '#3b82f6' }}>Update Exam</button>
              <button type="button" onClick={() => setEditingExam(null)} style={{ backgroundColor: '#6b7280' }}>Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <h2>Teacher Dashboard</h2>
          <p>Welcome back, <strong>{user.fullName}</strong></p>

          {/* Summary Section */}
          <div className="summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px', marginBottom: '30px' }}>
            <div className="stat-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f8fafc' }}>
              <h3>{stats.total}</h3>
              <p>Total Exams</p>
            </div>
            <div className="stat-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', backgroundColor: '#fff7ed' }}>
              <h3>{stats.draft}</h3>
              <p>Drafts</p>
            </div>
            <div className="stat-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f0fdf4' }}>
              <h3>{stats.open}</h3>
              <p>Open Registration</p>
            </div>
            <div className="stat-card" style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f1f5f9' }}>
              <h3>{stats.completed}</h3>
              <p>Completed</p>
            </div>
          </div>

          <h3>Your Exams</h3>
          {safeExams.length === 0 ? (
            <p style={{ padding: '20px', border: '1px dashed #ccc', borderRadius: '8px', textAlign: 'center' }}>
              You haven't created any exams yet.
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                    <th style={{ padding: '12px 10px' }}>Title</th>
                    <th style={{ padding: '12px 10px' }}>Course</th>
                    <th style={{ padding: '12px 10px' }}>Date</th>
                    <th style={{ padding: '12px 10px' }}>Status</th>
                    <th style={{ padding: '12px 10px' }}>Reg.</th>
                    <th style={{ padding: '12px 10px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {safeExams.map(exam => (
                    <tr key={exam.id} style={{ borderBottom: '1px solid #f9f9f9' }}>
                      <td style={{ padding: '10px' }}>{exam.title}</td>
                      <td style={{ padding: '10px' }}>{getCourseTitle(exam.courseId)}</td>
                      <td style={{ padding: '10px' }}>{exam.date || 'TBD'}</td>
                      <td style={{ padding: '10px' }}>
                        <span className={`status-badge status-${exam.status}`} style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '0.8em',
                          fontWeight: 'bold',
                          backgroundColor: exam.status === 'registration_open' ? '#dcfce7' : 
                                           exam.status === 'draft' ? '#ffedd5' : 
                                           exam.status === 'completed' ? '#f1f5f9' : '#e2e8f0'
                        }}>
                          {ExamService.formatStatus(exam.status)}
                        </span>
                      </td>
                      <td style={{ padding: '10px' }}>{exam.registeredCount || 0}</td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          <button 
                            onClick={() => handleEdit(exam)}
                            style={{ backgroundColor: '#3b82f6', padding: '4px 8px', fontSize: '0.8em' }}
                          >
                            Edit
                          </button>
                          <select 
                            value={exam.status} 
                            onChange={(e) => handleStatusChange(exam.id, e.target.value)}
                            style={{ padding: '4px', borderRadius: '4px', fontSize: '0.8em' }}
                          >
                            <option value="draft">Draft</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="registration_open">Open</option>
                            <option value="registration_closed">Closed</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button 
                            onClick={() => handleDelete(exam.id)}
                            style={{ backgroundColor: '#ef4444', padding: '4px 8px', fontSize: '0.8em' }}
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
          {courses.length === 0 ? (
            <p>No courses assigned.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' }}>
              {courses.map((course) => (
                <div key={course.id} style={{ padding: '15px', border: '1px solid #eee', borderRadius: '8px' }}>
                  <strong>{course.title}</strong>
                  <p style={{ fontSize: '0.8em', color: '#666', margin: '5px 0' }}>{course.description}</p>
                  <div style={{ fontSize: '0.8em', fontWeight: 'bold' }}>Students: {course.getStudentCount ? course.getStudentCount() : 0}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default TeacherDashboard;
