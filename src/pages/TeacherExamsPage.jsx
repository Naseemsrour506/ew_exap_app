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
    NotifyService.info(`Exam status changed to ${newStatus}`);
  }

  return (
    <div className="page-card">
      <h2>Teacher Exams</h2>
      <p>Manage exams for teacher: {user.fullName}</p>

      {exams.length === 0 ? (
        <p>No exams found.</p>
      ) : (
        <ul>
          {exams.map((exam) => (
            <li key={exam.id}>
              <strong>{exam.title}</strong>
              <br />
              {exam.description}
              <br />
              Status: <strong>{exam.status}</strong>
              <br />
              Questions: {exam.getQuestionsCount()}
              <br />

              <button onClick={() => handleStatusChange(exam.id, 'draft')}>
                Draft
              </button>

              <button onClick={() => handleStatusChange(exam.id, 'published')}>
                Publish
              </button>

              <button onClick={() => handleStatusChange(exam.id, 'closed')}>
                Close
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TeacherExamsPage;