import { useState } from 'react';
import MockApiService from '../services/MockApiService';
import ExamService from '../services/ExamService';
import NotifyService from '../services/NotifyService';
import Question from '../models/Question';

function CreateExamPage({ user, onCancel, onCreated }) {
  const courses = MockApiService.getCoursesByTeacherId(user.id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    courseId: courses.length > 0 ? courses[0].id : '',
    date: '',
    duration: '',
    location: '',
    status: 'draft',
    maxStudents: 30,
    questions: []
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswerIndex: 0
  });

  const handleAddQuestion = () => {
    if (!currentQuestion.text) {
      NotifyService.error("Question text is required");
      return;
    }
    
    const newQuestion = new Question(
      Date.now(),
      currentQuestion.text,
      [...currentQuestion.options],
      currentQuestion.correctAnswerIndex
    );

    setExamData({
      ...examData,
      questions: [...examData.questions, newQuestion]
    });

    setCurrentQuestion({
      text: '',
      options: ['', '', '', ''],
      correctAnswerIndex: 0
    });
    
    NotifyService.info("Question added to exam");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (examData.questions.length === 0) {
      NotifyService.error('Please add at least one question.');
      return;
    }

    try {
      setIsSubmitting(true);
      await ExamService.createExam({
        ...examData,
        courseId: parseInt(examData.courseId),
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
    <div className="page-card">
      <h2>Create New Exam</h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <div className="form-group">
              <label htmlFor="title">Exam Title</label>
              <input 
                id="title"
                type="text" 
                value={examData.title} 
                onChange={(e) => setExamData({...examData, title: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="courseId">Course</label>
              <select 
                id="courseId"
                value={examData.courseId} 
                onChange={(e) => setExamData({...examData, courseId: e.target.value})}
              >
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input 
                id="date"
                type="date" 
                value={examData.date} 
                onChange={(e) => setExamData({...examData, date: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duration (minutes)</label>
              <input 
                id="duration"
                type="number" 
                value={examData.duration} 
                onChange={(e) => setExamData({...examData, duration: e.target.value})}
                required 
              />
            </div>
          </div>

          <div>
            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input 
                id="location"
                type="text" 
                value={examData.location} 
                onChange={(e) => setExamData({...examData, location: e.target.value})}
                required 
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Initial Status</label>
              <select 
                id="status"
                value={examData.status} 
                onChange={(e) => setExamData({...examData, status: e.target.value})}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="registration_open">Registration Open</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea 
                id="description"
                value={examData.description} 
                onChange={(e) => setExamData({...examData, description: e.target.value})}
                required 
                style={{ width: '100%', minHeight: '100px', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '30px', border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: '#f9fafb' }}>
          <h4>Add Questions</h4>
          <p style={{ fontSize: '0.9em', color: '#666' }}>Current questions in exam: {examData.questions.length}</p>
          
          <div className="form-group">
            <label htmlFor="questionText">Question Text</label>
            <input 
              id="questionText"
              type="text" 
              value={currentQuestion.text} 
              onChange={(e) => setCurrentQuestion({...currentQuestion, text: e.target.value})}
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {currentQuestion.options.map((opt, idx) => (
              <div key={idx} className="form-group">
                <label htmlFor={`opt-${idx}`}>Option {idx + 1}</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input 
                    id={`opt-${idx}`}
                    type="text" 
                    value={opt} 
                    onChange={(e) => {
                      const newOpts = [...currentQuestion.options];
                      newOpts[idx] = e.target.value;
                      setCurrentQuestion({...currentQuestion, options: newOpts});
                    }}
                  />
                  <input 
                    type="radio" 
                    name="correct" 
                    checked={currentQuestion.correctAnswerIndex === idx}
                    onChange={() => setCurrentQuestion({...currentQuestion, correctAnswerIndex: idx})}
                    style={{ width: 'auto' }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <button type="button" onClick={handleAddQuestion} style={{ backgroundColor: '#3b82f6', marginTop: '10px' }}>
            Add Question to List
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
          <button type="submit" disabled={isSubmitting} style={{ backgroundColor: '#10b981' }}>
            {isSubmitting ? 'Creating...' : 'Create Exam'}
          </button>
          <button type="button" onClick={onCancel} style={{ backgroundColor: '#6b7280' }}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default CreateExamPage;
