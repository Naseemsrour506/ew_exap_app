import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import NotifyService from '../services/NotifyService';

function TeacherExamsPage({ user, onOpenCreate }) {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);

  useEffect(() => {
    if (user && user.id) {
      loadExams();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const loadExams = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await ExamService.getExamsByTeacherId(user.id);
      setExams(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load exams. Backend might be offline.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (examId, newStatus) => {
    try {
      await ExamService.changeExamStatus(examId, newStatus);
      NotifyService.success(`Status updated to ${ExamService.formatStatus(newStatus)}`);
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to update status");
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      try {
        await ExamService.deleteExam(examId);
        NotifyService.success('Exam deleted successfully');
        await loadExams();
      } catch (err) {
        NotifyService.error('Failed to delete exam');
      }
    }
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

  const getCourseName = (courseId) => {
    try {
      const course = MockApiService.getCourses().find(c => String(c.id) === String(courseId));
      return course ? course.title : `Course ${courseId}`;
    } catch (e) {
      return `Course ${courseId}`;
    }
  };

  if (isLoading) return <div className="page-card"><p>Loading exams...</p></div>;
  if (error) return (
    <div className="page-card">
      <p className="error-message" style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Manage Exams</h2>
            <button onClick={onOpenCreate} style={{ backgroundColor: '#10b981' }}>+ Create New Exam</button>
          </div>
          
          <div className="summary-section" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
            <span style={{ padding: '5px 10px', backgroundColor: '#f1f5f9', borderRadius: '15px', fontSize: '0.9em' }}>Total: {exams.length}</span>
            <span style={{ padding: '5px 10px', backgroundColor: '#dcfce7', borderRadius: '15px', fontSize: '0.9em' }}>Open: {exams.filter(e => e.status === 'registration_open').length}</span>
          </div>

          {exams.length === 0 ? (
            <div style={{ padding: '40px', border: '1px dashed #ccc', borderRadius: '8px', textAlign: 'center' }}>
              <p>No exams found.</p>
              <button onClick={onOpenCreate} style={{ marginTop: '10px', backgroundColor: '#10b981' }}>Create Your First Exam</button>
            </div>
          ) : (
            <ul className="exam-list">
              {exams.map((exam) => (
                <li key={exam.id} className="exam-item" style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                  <div className="exam-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0' }}>{exam.title}</h4>
                      <div style={{ fontSize: '0.85em', color: '#666' }}>
                        Course: {getCourseName(exam.courseId)} | 
                        Date: {exam.date || 'TBD'} | 
                        Students: {exam.registeredCount || 0}
                      </div>
                    </div>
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
                  </div>

                  <p className="exam-description" style={{ margin: '10px 0', fontSize: '0.9em' }}>{exam.description}</p>

                  <div className="exam-actions" style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
                    <button onClick={() => setEditingExam(exam)} style={{ backgroundColor: '#3b82f6', fontSize: '0.85em' }}>Edit</button>
                    
                    <select 
                      value={exam.status} 
                      onChange={(e) => handleStatusChange(exam.id, e.target.value)}
                      style={{ padding: '4px', borderRadius: '4px', fontSize: '0.85em' }}
                    >
                      <option value="draft">Draft</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="registration_open">Open</option>
                      <option value="registration_closed">Closed</option>
                      <option value="completed">Completed</option>
                    </select>

                    <button
                      onClick={() => handleDelete(exam.id)}
                      style={{ backgroundColor: '#ef4444', fontSize: '0.85em' }}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export default TeacherExamsPage;
