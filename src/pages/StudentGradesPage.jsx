import ResultService from '../services/ResultService';
import ExamService from '../services/ExamService';

function StudentGradesPage({ user }) {
  const results = ResultService.getResultsByStudentId(user.id);

  const getExamTitle = (examId) => {
    const exam = ExamService.getExamById(examId);
    return exam ? exam.title : 'Unknown Exam';
  };

  return (
    <div className="page-card">
      <h2>Your Grades & Feedback</h2>
      
      {results.length === 0 ? (
        <p>You haven't completed any exams yet.</p>
      ) : (
        <ul className="exam-list">
          {results.map((result) => (
            <li key={result.id} className="exam-item">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{getExamTitle(result.examId)}</strong>
                <span>{new Date(result.date).toLocaleDateString()}</span>
              </div>
              <div style={{ marginTop: '10px' }}>
                <p>Score: <strong>{result.score} / {result.totalQuestions}</strong></p>
                <p>Grade: <strong>{Math.round((result.score / result.totalQuestions) * 100)}%</strong></p>
                <p>Feedback: <em>{result.feedback}</em></p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentGradesPage;
