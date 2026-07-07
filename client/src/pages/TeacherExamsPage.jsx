import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import CourseService from '../services/CourseService';
import NotifyService from '../services/NotifyService';
import ResultService from '../services/ResultService';
import Question from '../models/Question';

function TeacherExamsPage({ user, onOpenCreate, initialStatusFilter, initialCourseFilter }) {
  const [exams, setExams] = useState([]);
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [expandedExamId, setExpandedExamId] = useState(null);
  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentError, setStudentError] = useState(null);

  // Submissions review (Step 4B)
  const [expandedSubmissionsExamId, setExpandedSubmissionsExamId] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsError, setSubmissionsError] = useState(null);
  
  // Search and Filter states.
  // statusFilter can be pre-set from the Teacher Dashboard stat cards.
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter || 'all');
  // Course filter: 'all' or a specific courseId. Can be pre-set when the
  // teacher clicks a course on the dashboard.
  const [courseFilter, setCourseFilter] = useState(initialCourseFilter || 'all');

  useEffect(() => {
    setStatusFilter(initialStatusFilter || 'all');
  }, [initialStatusFilter]);

  useEffect(() => {
    setCourseFilter(initialCourseFilter || 'all');
  }, [initialCourseFilter]);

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

  const handleToggleSubmissions = async (examId) => {
    if (expandedSubmissionsExamId === examId) {
      setExpandedSubmissionsExamId(null);
      setSubmissionsError(null);
      return;
    }

    setExpandedSubmissionsExamId(examId);
    setSubmissionsLoading(true);
    setSubmissionsError(null);
    setSubmissions([]);

    try {
      const data = await ResultService.getResultsByExamId(examId);
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      setSubmissionsError('Failed to load submissions.');
    } finally {
      setSubmissionsLoading(false);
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
      // Load this teacher's exams and courses together so the course filter
      // can show real course titles.
      const [data, coursesData] = await Promise.all([
        ExamService.getExamsByTeacherId(user.id),
        CourseService.getCoursesByTeacherId(user.id),
      ]);
      setExams(Array.isArray(data) ? data : []);
      setTeacherCourses(Array.isArray(coursesData) ? coursesData : []);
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

  const updateQuestionType = (qIdx, newType) => {
    const newQuestions = [...editingExam.questions];
    if (newType === 'true_false') {
      newQuestions[qIdx] = {
        ...newQuestions[qIdx],
        type: 'true_false',
        options: ['True', 'False'],
        correctAnswerIndex: 0
      };
    } else {
      newQuestions[qIdx] = {
        ...newQuestions[qIdx],
        type: 'multiple_choice',
        options: ['', '', '', ''],
        correctAnswerIndex: 0
      };
    }
    setEditingExam({ ...editingExam, questions: newQuestions });
  };

  // Course title lookup from the teacher's real courses (fallback below).
  const courseTitleById = {};
  (Array.isArray(teacherCourses) ? teacherCourses : []).forEach(c => {
    courseTitleById[String(c.id)] = c.title;
  });

  const getCourseName = (courseId) => courseTitleById[String(courseId)] || `Course ${courseId}`;

  // Build the course filter options from the courses that actually appear in
  // this teacher's exams, so every exam is reachable and titles stay real.
  const courseOptions = [...new Set(exams.map(e => String(e.courseId)))].map(id => ({
    id,
    title: getCourseName(id),
  }));

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
    const matchesCourse = courseFilter === 'all' || String(exam.courseId) === String(courseFilter);
    return matchesSearch && matchesStatus && matchesCourse;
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
          <div className="page-header">
            <h2>Edit Exam</h2>
            <div className="page-header-actions">
              <button onClick={() => setEditingExam(null)} className="secondary">Back to List</button>
            </div>
          </div>

          <form className="form-wide" onSubmit={handleUpdate}>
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
                <button type="button" onClick={handleAddQuestion} className="success btn-sm">+ Add Question</button>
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
                    <button type="button" onClick={() => handleRemoveQuestion(qIdx)} className="danger btn-sm">Remove</button>
                  </div>

                  <div className="form-group" style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '0.8rem' }}>Question Type</label>
                    <select
                      value={q.type || 'multiple_choice'}
                      onChange={(e) => updateQuestionType(qIdx, e.target.value)}
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true_false">True / False</option>
                    </select>
                  </div>

                  {(q.type || 'multiple_choice') === 'true_false' ? (
                    <div style={{ display: 'grid', gap: '8px' }}>
                      <label style={{ fontSize: '0.8rem' }}>Correct answer</label>
                      {q.options.map((opt, oIdx) => (
                        <label key={oIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={q.correctAnswerIndex === oIdx}
                            onChange={() => updateQuestion(qIdx, 'correctAnswerIndex', oIdx)}
                            style={{ width: 'auto' }}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  ) : (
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
                  )}
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="submit" className="success grow">Save Changes</button>
              <button type="button" onClick={() => setEditingExam(null)} className="secondary grow">Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h2>Manage Exams</h2>
              <p className="subtitle">Create, edit, and review all of your exams.</p>
            </div>
            <div className="page-header-actions">
              <button onClick={onOpenCreate} className="success">+ Create New Exam</button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="filter-bar">
            <div className="filter-search">
              <input
                type="text"
                placeholder="Search by title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-select">
              <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
                <option value="all">All Courses</option>
                {courseOptions.map(course => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>
            <div className="filter-select">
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
            <div className="empty-state">
              <p>No exams match your filters.</p>
              <div className="empty-actions">
                <button onClick={() => { setSearchTerm(''); setStatusFilter('all'); setCourseFilter('all'); }} className="secondary">Clear Filters</button>
              </div>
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
                    <div className="actions">
                      {exam.status !== 'completed' && (
                        <button onClick={() => setEditingExam(exam)} className="btn-sm">Edit</button>
                      )}
                      <button onClick={() => handleDuplicate(exam)} className="secondary btn-sm">Duplicate</button>
                      <button onClick={() => handleDelete(exam.id)} className="danger btn-sm">Delete</button>
                      <button onClick={() => handleToggleRegisteredStudents(exam.id)} className="secondary btn-sm">
                        {expandedExamId === exam.id ? 'Hide Registered Students' : 'View Registered Students'}
                      </button>
                      <button onClick={() => handleToggleSubmissions(exam.id)} className="secondary btn-sm">
                        {expandedSubmissionsExamId === exam.id ? 'Hide Submissions' : 'View Submissions'}
                      </button>
                    </div>
                  </div>

                  {expandedExamId === exam.id && (
                    <div style={{ marginTop: '20px', padding: '20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0', borderTop: '4px solid #0ea5e9' }}>
                      <h4 style={{ margin: '0 0 16px 0', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>👥 Registered Students</span>
                        {!studentLoading && !studentError && (
                          <span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>{registeredStudents.length}</span>
                        )}
                      </h4>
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

                  {expandedSubmissionsExamId === exam.id && (
                    <div style={{ marginTop: '20px', padding: '20px', background: '#faf5ff', borderRadius: '14px', border: '1px solid #e9d5ff', borderTop: '4px solid #8b5cf6' }}>
                      <h4 style={{ margin: '0 0 16px 0', color: '#6d28d9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>📝 Submissions</span>
                        {!submissionsLoading && !submissionsError && (
                          <span className="status-badge" style={{ background: '#f3e8ff', color: '#6d28d9' }}>{submissions.length}</span>
                        )}
                      </h4>
                      {submissionsLoading ? (
                        <p>Loading submissions...</p>
                      ) : submissionsError ? (
                        <p style={{ color: '#dc2626' }}>{submissionsError}</p>
                      ) : submissions.length === 0 ? (
                        <p style={{ color: '#64748b' }}>No submissions yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {submissions.map((sub) => (
                            <div key={sub.id} style={{ padding: '16px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                                <strong>{sub.studentName}</strong>
                                <span>Score: <strong>{sub.score}/{sub.totalQuestions}</strong></span>
                                <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{sub.date ? new Date(sub.date).toLocaleString() : 'N/A'}</span>
                              </div>
                              {sub.feedback && (
                                <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#4b5563' }}>Feedback: {sub.feedback}</p>
                              )}
                              {(exam.questions || []).map((q, qIdx) => {
                                const selected = sub.answers ? sub.answers[q.id] : undefined;
                                return (
                                  <div key={q.id} style={{ marginBottom: '12px' }}>
                                    <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
                                      {qIdx + 1}. {q.text}
                                      <span style={{ marginLeft: '8px', fontSize: '0.7rem', fontWeight: 600, color: '#6b21a8', background: '#f3e8ff', padding: '2px 8px', borderRadius: '999px' }}>
                                        {(q.type || 'multiple_choice') === 'true_false' ? 'True / False' : 'Multiple Choice'}
                                      </span>
                                    </p>
                                    <div style={{ display: 'grid', gap: '4px' }}>
                                      {q.options.map((opt, optIdx) => {
                                        const isCorrect = optIdx === q.correctAnswerIndex;
                                        const isSelected = Number(selected) === optIdx;
                                        return (
                                          <div key={optIdx} style={{
                                            padding: '6px 10px',
                                            borderRadius: '8px',
                                            fontSize: '0.9rem',
                                            background: isCorrect ? '#dcfce7' : isSelected ? '#fee2e2' : '#f8fafc',
                                            border: '1px solid ' + (isCorrect ? '#86efac' : isSelected ? '#fca5a5' : '#e2e8f0')
                                          }}>
                                            {opt}
                                            {isCorrect && isSelected && <span style={{ color: '#15803d', fontWeight: 700 }}> ✓ correct (selected)</span>}
                                            {isCorrect && !isSelected && <span style={{ color: '#15803d', fontWeight: 700 }}> ✓ correct</span>}
                                            {isSelected && !isCorrect && <span style={{ color: '#991b1b', fontWeight: 700 }}> ✗ selected</span>}
                                          </div>
                                        );
                                      })}
                                      {selected === undefined && (
                                        <span style={{ fontSize: '0.8rem', color: '#a16207' }}>No answer recorded for this question.</span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ))}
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
