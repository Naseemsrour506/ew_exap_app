import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import MockApiService from '../services/MockApiService';
import NotifyService from '../services/NotifyService';
import Question from '../models/Question';

function TeacherExamsPage({ user, onOpenCreate }) {
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [expandedExamId, setExpandedExamId] = useState(null);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentError, setStudentError] = useState(null);
  
  // Search and Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleToggleRegisteredStudents = async (examId) => {
    if (expandedExamId === examId) {
      setExpandedExamId(null);
      setStudentError(null);
      return;
    }

    setExpandedExamId(examId);
    setStudentLoading(true);
    setStudentError(null);
    setRegisteredStudents([]);

    try {
      const students = await ExamService.getRegisteredStudentsByExamId(examId);
      setRegisteredStudents(Array.isArray(students) ? students : []);
    } catch (err) {
      setStudentError('Failed to load registered students.');
    } finally {
      setStudentLoading(false);
    }
  };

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

  const handleDuplicate = async (exam) => {
    try {
      const { id, ...duplicateData } = exam;
      await ExamService.createExam({
        ...duplicateData,
        title: `${exam.title} (Copy)`,
        status: 'draft',
        registeredCount: 0
      });
      NotifyService.success("Exam duplicated as draft");
      await loadExams();
    } catch (err) {
      NotifyService.error("Failed to duplicate exam");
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

  const handleAddQuestion = () => {
    const newQuestion = new Question(Date.now(), '', ['', '', '', ''], 0);
    setEditingExam({
      ...editingExam,
      questions: [...(editingExam.questions || []), newQuestion]
    });
  };

  const handleRemoveQuestion = (idx) => {
    const newQuestions = [...editingExam.questions];
    newQuestions.splice(idx, 1);
    setEditingExam({ ...editingExam, questions: newQuestions });
  };

  const updateQuestion = (idx, field, value) => {
    const newQuestions = [...editingExam.questions];
    newQuestions[idx] = { ...newQuestions[idx], [field]: value };
    setEditingExam({ ...editingExam, questions: newQuestions });
  };

  const updateOption = (qIdx, optIdx, value) => {
    const newQuestions = [...editingExam.questions];
    const newOptions = [...newQuestions[qIdx].options];
    newOptions[optIdx] = value;
    newQuestions[qIdx] = { ...newQuestions[qIdx], options: newOptions };
    setEditingExam({ ...editingExam, questions: newQuestions });
  };

  const getCourseName = (courseId) => {
    try {
      const course = MockApiService.getCourses().find(c => String(c.id) === String(courseId));
      return course ? course.title : `Course ${courseId}`;
    } catch (e) {
      return `Course ${courseId}`;
    }
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) return <div className="page-card"><p>Loading exams...</p></div>;
  if (error) return (
    <div className="page-card">
      <p style={{color: 'red'}}>{error}</p>
      <button onClick={loadExams} style={{marginTop: '10px'}}>Retry</button>
    </div>
  );

  return (
    <div className="page-card">
      {editingExam ? (
        <div className="edit-form" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Edit Exam</h2>
            <button onClick={() => setEditingExam(null)} className="secondary">Back to List</button>
          </div>
          
          <form onSubmit={handleUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  value={editingExam.title || ''} 
                  onChange={(e) => setEditingExam({...editingExam, title: e.target.value})}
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
                  <option value="registration_open">Registration Open</option>
                  <option value="registration_closed">Registration Closed</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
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
              <div className="form-group">
                <label>Location</label>
                <input 
                  type="text" 
                  value={editingExam.location || ''} 
                  onChange={(e) => setEditingExam({...editingExam, location: e.target.value})}
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea 
                value={editingExam.description || ''} 
                onChange={(e) => setEditingExam({...editingExam, description: e.target.value})}
                required 
                style={{ width: '100%', minHeight: '80px' }}
              />
            </div>

            <div style={{ marginTop: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3>Questions ({editingExam.questions?.length || 0})</h3>
                <button type="button" onClick={handleAddQuestion} style={{ backgroundColor: '#10b981', padding: '6px 12px' }}>+ Add Question</button>
              </div>

              {editingExam.questions?.map((q, qIdx) => (
                <div key={qIdx} style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '15px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                    <input 
                      type="text" 
                      placeholder="Question text"
                      value={q.text}
                      onChange={(e) => updateQuestion(qIdx, 'text', e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <button type="button" onClick={() => handleRemoveQuestion(qIdx)} className="danger" style={{ padding: '6px 12px' }}>Remove</button>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input 
                          type="text" 
                          placeholder={`Option ${oIdx + 1}`}
                          value={opt}
                          onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                        />
                        <input 
                          type="radio" 
                          name={`correct-${qIdx}`}
                          checked={q.correctAnswerIndex === oIdx}
                          onChange={() => updateQuestion(qIdx, 'correctAnswerIndex', oIdx)}
                          style={{ width: 'auto' }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '30px' }}>
              <button type="submit" style={{ flex: 1 }}>Save Changes</button>
              <button type="button" onClick={() => setEditingExam(null)} className="secondary" style={{ flex: 1 }}>Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h2>Manage Exams</h2>
            <button onClick={onOpenCreate} style={{ backgroundColor: '#10b981' }}>+ Create New Exam</button>
          </div>
          
          {/* Search and Filters */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <input 
                type="text" 
                placeholder="Search by title..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div style={{ width: '200px' }}>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="registration_open">Open</option>
                <option value="registration_closed">Closed</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {filteredExams.length === 0 ? (
            <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center' }}>
              <p style={{ color: '#64748b', fontSize: '1.1rem' }}>No exams match your filters.</p>
              <button onClick={() => { setSearchTerm(''); setStatusFilter('all'); }} className="secondary" style={{ marginTop: '15px' }}>Clear Filters</button>
            </div>
          ) : (
            <div className="exam-grid">
              {filteredExams.map((exam) => (
                <div key={exam.id} className="exam-item">
                  <div className="exam-header">
                    <div>
                      <h4 className="exam-title">{exam.title}</h4>
                      <div className="exam-meta">
                        <span>Course: <strong>{getCourseName(exam.courseId)}</strong></span>
                        <span>Date: <strong>{exam.date || 'TBD'}</strong></span>
                      </div>
                    </div>
                    <span className={`status-badge status-${exam.status}`}>
                      {ExamService.formatStatus(exam.status)}
                    </span>
                  </div>

                  <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '15px 0' }}>{exam.description}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '15px' }}>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                      <strong>{exam.questions?.length || 0}</strong> Questions | 
                      <strong> {exam.registeredCount || 0}</strong> Registered
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {exam.status !== 'completed' && (
                        <button onClick={() => setEditingExam(exam)} style={{ backgroundColor: '#3b82f6', padding: '6px 12px' }}>Edit</button>
                      )}
                      <button onClick={() => handleDuplicate(exam)} style={{ backgroundColor: '#6366f1', padding: '6px 12px' }}>Duplicate</button>
                      <button onClick={() => handleDelete(exam.id)} className="danger" style={{ padding: '6px 12px' }}>Delete</button>
                      <button onClick={() => handleToggleRegisteredStudents(exam.id)} style={{ backgroundColor: '#0ea5e9', padding: '6px 12px' }}>
                        {expandedExamId === exam.id ? 'Hide Registered Students' : 'View Registered Students'}
                      </button>
                    </div>
                  </div>

                  {expandedExamId === exam.id && (
                    <div style={{ marginTop: '20px', padding: '20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                      {studentLoading ? (
                        <p>Loading registered students...</p>
                      ) : studentError ? (
                        <p style={{ color: '#dc2626' }}>{studentError}</p>
                      ) : registeredStudents.length === 0 ? (
                        <p style={{ color: '#64748b' }}>No students registered yet.</p>
                      ) : (
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr>
                                <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e2e8f0' }}>Student Name</th>
                                <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e2e8f0' }}>Email</th>
                                <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid #e2e8f0' }}>Registration Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {registeredStudents.map((student) => (
                                <tr key={student.studentId}>
                                  <td style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>{student.name}</td>
                                  <td style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>{student.email}</td>
                                  <td style={{ padding: '10px', borderBottom: '1px solid #e2e8f0' }}>{student.registrationDate || 'N/A'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default TeacherExamsPage;
