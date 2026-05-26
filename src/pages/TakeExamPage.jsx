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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate score
    let score = 0;
    exam.questions.forEach(q => {
      if (answers[q.id] === q.correctAnswerIndex) {
        score++;
      }
    });

    ResultService.saveResult(
      user.id,
      exam.id,
      score,
      exam.questions.length,
      answers
    );

    onFinish();
  };

  return (
    <div className="page-card">
      <h2>Taking Exam: {exam.title}</h2>
      <p>{exam.description}</p>

      <form onSubmit={handleSubmit}>
        {exam.questions.map((question, index) => (
          <div key={question.id} className="question-block">
            <p><strong>Question {index + 1}:</strong> {question.text}</p>
            <div className="options">
              {question.options.map((option, optIndex) => (
                <div key={optIndex}>
                  <label>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={optIndex}
                      checked={answers[question.id] === optIndex}
                      onChange={() => handleOptionChange(question.id, optIndex)}
                      required
                    />
                    {option}
                  </label>
                </div>
              ))}
            </div>
          </div>
        ))}

        <button type="submit" className="submit-btn" style={{ marginTop: '20px' }}>
          Submit Exam
        </button>
      </form>
    </div>
  );
}

export default TakeExamPage;
