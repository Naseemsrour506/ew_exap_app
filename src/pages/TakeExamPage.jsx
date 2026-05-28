import { useState } from 'react';
import ResultService from '../services/ResultService';

function TakeExamPage({ exam, user, onFinish }) {
  const [answers, setAnswers] = useState({});

  const handleOptionChange = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Calculate score
    let score = 0;
    exam.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswerIndex) {
        score++;
      }
    });

    try {
      await ResultService.saveResult(
        user.id,
        exam.id,
        score,
        exam.questions.length,
        answers,
        user.fullName,
        exam.title
      );
      onFinish();
    } catch (err) {
      alert("Failed to save exam results. Please check your connection.");
    }
  };

  return (
    <div className="page-card" style={{ maxWidth: '850px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px' }}>
        <h2 style={{ marginBottom: '8px' }}>{exam.title}</h2>
        <p style={{ color: '#64748b', fontSize: '1.1rem' }}>{exam.description}</p>
        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.9rem', color: '#64748b' }}>
          <span>Duration: <strong>{exam.duration} mins</strong></span>
          <span>Questions: <strong>{exam.questions.length}</strong></span>
          <span>Student: <strong>{user.fullName}</strong></span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {exam.questions.map((question, index) => (
          <div key={question.id} className="question-block" style={{ marginBottom: '30px', padding: '25px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '20px' }}>
              <span style={{ color: '#4f46e5', marginRight: '10px' }}>{index + 1}.</span> 
              {question.text}
            </p>
            <div className="options" style={{ display: 'grid', gap: '12px' }}>
              {question.options.map((option, optIndex) => (
                <label key={optIndex} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '15px', 
                  padding: '15px', 
                  background: 'white', 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: answers[question.id] === optIndex ? '0 0 0 2px #4f46e5' : 'none'
                }}>
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={optIndex}
                    checked={answers[question.id] === optIndex}
                    onChange={() => handleOptionChange(question.id, optIndex)}
                    required
                    style={{ width: '18px', height: '18px', accentColor: '#4f46e5' }}
                  />
                  <span style={{ fontSize: '1rem' }}>{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <button type="submit" style={{ width: '100%', maxWidth: '300px', padding: '15px', fontSize: '1.1rem' }}>
            Submit My Answers
          </button>
          <p style={{ marginTop: '15px', color: '#64748b', fontSize: '0.9rem' }}>
            Make sure you have answered all questions before submitting.
          </p>
        </div>
      </form>
    </div>
  );
}

export default TakeExamPage;
