import { useState } from 'react';
import ExamService from '../services/ExamService';
import NotifyService from '../services/NotifyService';

function TeacherExamsPage({ user }) {
  const [exams, setExams] = useState(
    ExamService.getExamsByTeacherId(user.id)
  );

  function handleStatusChange(examId, newStatus) {
    ExamService.changeExamStatus(examId, newStatus);
    setExams([...ExamService.getExamsByTeacherId(user.id)]);
    NotifyService.info(
      `Exam status changed to ${ExamService.formatStatus(newStatus)}`
    );
  }

  return (
    <div className="page-card">
      <h2>Teacher Exams</h2>
      <p>Manage exams for teacher: {user.fullName}</p>

      {exams.length === 0 ? (
        <p>No exams found.</p>
      ) : (
        <ul className="exam-list">
          {exams.map((exam) => (
            <li key={exam.id} className="exam-item">
              <div className="exam-header">
                <span className="exam-title">{exam.title}</span>

                <span className={`status-badge status-${exam.status}`}>
                  {ExamService.formatStatus(exam.status)}
                </span>
              </div>

              <p className="exam-description">{exam.description}</p>

              <div className="exam-meta">
                Questions: {exam.getQuestionsCount()} | Students: {exam.registeredCount} / {exam.maxStudents || '∞'}
              </div>

              <div className="exam-actions">
                <button
                  onClick={() => handleStatusChange(exam.id, 'scheduled')}
                >
                  Scheduled
                </button>

                <button
                  onClick={() =>
                    handleStatusChange(exam.id, 'registration_open')
                  }
                >
                  Registration Open
                </button>

                <button
                  onClick={() =>
                    handleStatusChange(exam.id, 'registration_closed')
                  }
                >
                  Registration Closed
                </button>

                <button
                  onClick={() => handleStatusChange(exam.id, 'completed')}
                >
                  Completed
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TeacherExamsPage;