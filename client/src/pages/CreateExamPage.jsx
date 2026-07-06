import { useState, useEffect } from 'react';
import ExamService from '../services/ExamService';
import CourseService from '../services/CourseService';
import NotifyService from '../services/NotifyService';
import Question from '../models/Question';

function CreateExamPage({ user, onCancel, onCreated }) {
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [examData, setExamData] = useState({
    title: '',
    description: '',
    courseId: '',
    date: '',
    duration: '',
    location: '',
    status: 'draft',
    maxStudents: 30,
    questions: []
  });

  // Load the teacher's real courses from the backend for the course dropdown.
  useEffect(() => {
    let mounted = true;
    async function loadCourses() {
      try {
        setCoursesLoading(true);
        const data = await CourseService.getCoursesByTeacherId(user.id);
        const safe = Array.isArray(data) ? data : [];
        if (!mounted) return;
        setCourses(safe);
        // Default the dropdown to the first course once loaded.
        if (safe.length > 0) {
          setExamData(prev => (prev.courseId ? prev : { ...prev, courseId: safe[0].id }));
        }
      } catch (err) {
        console.error('Failed to load teacher courses', err);
      } finally {
        if (mounted) setCoursesLoading(false);
      }
    }
    loadCourses();
    return () => { mounted = false; };
  }, [user.id]);

  const hasCourses = courses.length > 0;

  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswerIndex: 0,
    type: 'multiple_choice'
  });

  const handleQuestionTypeChange = (newType) => {
    if (newType === 'true_false') {
      setCurrentQuestion({
        ...currentQuestion,
        type: 'true_false',
        options: ['True', 'False'],
        correctAnswerIndex: 0
      });
    } else {
      setCurrentQuestion({
        ...currentQuestion,
        type: 'multiple_choice',
        options: ['', '', '', ''],
        correctAnswerIndex: 0
      });
    }
  };

  const handleAddQuestion = () => {
    if (!currentQuestion.text) {
      NotifyService.error("Question text is required");
      return;
    }

    const newQuestion = new Question(
      Date.now(),
      currentQuestion.text,
      [...currentQuestion.options],
      currentQuestion.correctAnswerIndex,
      currentQuestion.type
    );

    setExamData({
      ...examData,
      questions: [...examData.questions, newQuestion]
    });

    setCurrentQuestion({
      text: '',
      options: ['', '', '', ''],
      correctAnswerIndex: 0,
      type: 'multiple_choice'
    });

    NotifyService.info("Question added to exam");
  };

  // Remove a single already-saved question from the exam being built.
  const handleRemoveSavedQuestion = (index) => {
    setExamData({
      ...examData,
      questions: examData.questions.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!hasCourses || !examData.courseId) {
      NotifyService.error('You have no courses yet. Create a course first.');
      return;
    }

    if (examData.questions.length === 0) {
      NotifyService.error('Please add at least one question.');
      return;
    }

    try {
      setIsSubmitting(true);
      await ExamService.createExam({
        ...examData,
        courseId: String(examData.courseId), // Ensure courseId is handled as a string for consistency
        teacherId: user.id,
        registeredCount: 0
      });
      
      NotifyService.success("Exam created successfully!");
      onCreated();
    } catch (err) {
      NotifyService.error("Failed to create exam. Is the backend running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-card" style={{ maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2>Create New Exam</h2>
        <p style={{ color: '#64748b' }}>Design your exam and add questions for your students.</p>
      </div>

      {!coursesLoading && !hasCourses && (
        <div style={{ padding: '20px', marginBottom: '25px', background: '#fef9c3', border: '1px solid #fde68a', borderRadius: '12px', color: '#854d0e' }}>
          You don't have any courses yet. Please create a course first — an exam must belong to one of your courses.
          <div style={{ marginTop: '12px' }}>
            <button type="button" onClick={onCancel} className="secondary">Back to Dashboard</button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
          <div>
            <div className="form-group">
              <label>Exam Title</label>
              <input 
                type="text" 
                placeholder="e.g. Final Midterm"
                value={examData.title} 
                onChange={(e) => setExamData({...examData, title: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label>Course</label>
              <select
                value={examData.courseId}
                onChange={(e) => setExamData({...examData, courseId: e.target.value})}
                disabled={!hasCourses}
              >
                {hasCourses ? (
                  courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))
                ) : (
                  <option value="">{coursesLoading ? 'Loading courses...' : 'No courses — create one first'}</option>
                )}
              </select>
            </div>

            <div className="form-group">
              <label>Exam Date</label>
              <input 
                type="date" 
                value={examData.date} 
                onChange={(e) => setExamData({...examData, date: e.target.value})}
                required 
              />
            </div>
          </div>

          <div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input 
                type="number" 
                placeholder="e.g. 90"
                value={examData.duration} 
                onChange={(e) => setExamData({...examData, duration: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input 
                type="text" 
                placeholder="e.g. Room 302 or Online"
                value={examData.location} 
                onChange={(e) => setExamData({...examData, location: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select 
                value={examData.status} 
                onChange={(e) => setExamData({...examData, status: e.target.value})}
              >
                <option value="draft">Draft (Private)</option>
                <option value="scheduled">Scheduled</option>
                <option value="registration_open">Registration Open (Visible to Students)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Max Students</label>
              <input 
                type="number" 
                value={examData.maxStudents} 
                onChange={(e) => setExamData({...examData, maxStudents: parseInt(e.target.value)})}
                required 
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea 
            value={examData.description} 
            onChange={(e) => setExamData({...examData, description: e.target.value})}
            required 
            placeholder="What should students know about this exam?"
            style={{ width: '100%', minHeight: '80px' }}
          />
        </div>

        <div style={{ marginTop: '30px', border: '1px solid var(--border-color)', padding: '25px', borderRadius: '16px', backgroundColor: '#f8fafc' }}>
          <h4 style={{ margin: '0 0 15px 0' }}>Add Questions ({examData.questions.length} added)</h4>
          
          <div className="form-group">
            <label>Question Type</label>
            <select
              value={currentQuestion.type}
              onChange={(e) => handleQuestionTypeChange(e.target.value)}
            >
              <option value="multiple_choice">Multiple Choice</option>
              <option value="true_false">True / False</option>
            </select>
          </div>

          <div className="form-group">
            <label>Question Text</label>
            <input
              type="text"
              placeholder="Enter your question here..."
              value={currentQuestion.text}
              onChange={(e) => setCurrentQuestion({...currentQuestion, text: e.target.value})}
            />
          </div>

          {currentQuestion.type === 'true_false' ? (
            <div style={{ display: 'grid', gap: '10px' }}>
              <label style={{ fontSize: '0.8rem' }}>Correct answer</label>
              {currentQuestion.options.map((opt, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="correct-q-new"
                    checked={currentQuestion.correctAnswerIndex === idx}
                    onChange={() => setCurrentQuestion({...currentQuestion, correctAnswerIndex: idx})}
                    style={{ width: 'auto' }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              {currentQuestion.options.map((opt, idx) => (
                <div key={idx} className="form-group" style={{ marginBottom: '10px' }}>
                  <label style={{ fontSize: '0.8rem' }}>Option {idx + 1}</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...currentQuestion.options];
                        newOpts[idx] = e.target.value;
                        setCurrentQuestion({...currentQuestion, options: newOpts});
                      }}
                    />
                    <input
                      type="radio"
                      name="correct-q-new"
                      checked={currentQuestion.correctAnswerIndex === idx}
                      onChange={() => setCurrentQuestion({...currentQuestion, correctAnswerIndex: idx})}
                      style={{ width: 'auto' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <button type="button" onClick={handleAddQuestion} style={{ backgroundColor: '#6366f1', marginTop: '10px', width: '100%' }}>
            + Add Question to Exam
          </button>
        </div>

        {/* Saved questions — stay visible while the teacher writes the next one */}
        <div style={{ marginTop: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0' }}>Saved Questions ({examData.questions.length})</h4>

          {examData.questions.length === 0 ? (
            <p style={{ padding: '20px', background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '12px', color: '#64748b', textAlign: 'center' }}>
              No questions added yet. Use the form above to add your first question.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {examData.questions.map((q, qIdx) => (
                <div key={q.id} style={{ padding: '18px', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                    <p style={{ fontWeight: 700 }}>
                      <span style={{ color: '#4f46e5', marginRight: '8px' }}>{qIdx + 1}.</span>
                      {q.text}
                      <span style={{ marginLeft: '10px', fontSize: '0.7rem', fontWeight: 600, color: '#4338ca', background: '#eef2ff', padding: '2px 8px', borderRadius: '999px', verticalAlign: 'middle' }}>
                        {(q.type || 'multiple_choice') === 'true_false' ? 'True / False' : 'Multiple Choice'}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemoveSavedQuestion(qIdx)}
                      className="danger"
                      style={{ padding: '6px 12px', fontSize: '0.8rem', flexShrink: 0 }}
                    >
                      Remove
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: '6px' }}>
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correctAnswerIndex;
                      return (
                        <div key={optIdx} style={{
                          padding: '6px 10px',
                          borderRadius: '8px',
                          fontSize: '0.9rem',
                          background: isCorrect ? '#dcfce7' : '#f8fafc',
                          border: '1px solid ' + (isCorrect ? '#86efac' : 'var(--border-color)')
                        }}>
                          {opt || <span style={{ color: '#94a3b8' }}>(empty)</span>}
                          {isCorrect && <span style={{ color: '#15803d', fontWeight: 700 }}> ✓ correct</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '15px', marginTop: '40px' }}>
          <button type="submit" disabled={isSubmitting || coursesLoading || !hasCourses} style={{ flex: 2, backgroundColor: '#10b981', opacity: (coursesLoading || !hasCourses) ? 0.6 : 1 }}>
            {isSubmitting ? 'Creating...' : 'Create Exam'}
          </button>
          <button type="button" onClick={onCancel} className="secondary" style={{ flex: 1 }}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default CreateExamPage;
