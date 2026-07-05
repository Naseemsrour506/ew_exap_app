import { useState, useEffect, useRef } from 'react';
import ResultService from '../services/ResultService';
import RegistrationService from '../services/RegistrationService';
import ExamService from '../services/ExamService';

function TakeExamPage({ exam, user, onFinish }) {
  const [answers, setAnswers] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [registeredExams, setRegisteredExams] = useState([]);
  const [regsLoading, setRegsLoading] = useState(true);
  const [regsError, setRegsError] = useState(null);

  // Timer (seconds remaining) for the current exam only
  const [remainingSeconds, setRemainingSeconds] = useState(() => (exam.duration || 0) * 60);
  const timerRef = useRef(null);

  // Guards against duplicate submissions (manual submit + automatic time-up submit).
  // submittedRef is synchronous so a second call is blocked immediately;
  // isSubmitting is state used to disable the button in the UI.
  const submittedRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOptionChange = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex,
    });
  };

  // Core submit used by BOTH the manual submit and the automatic time-up submit.
  // Answers are passed in explicitly so the auto path always grades the latest
  // answers (no stale closure) and never depends on an event object.
  const submitExam = async (currentAnswers) => {
    // Prevent duplicate submissions from the frontend.
    if (submittedRef.current) return;
    submittedRef.current = true;
    setIsSubmitting(true);

    // Calculate score. Unanswered questions simply don't match the correct
    // answer, so they are counted as incorrect.
    let score = 0;
    exam.questions.forEach(q => {
      if (currentAnswers[q.id] === q.correctAnswerIndex) {
        score++;
      }
    });

    try {
      await ResultService.saveResult(
        user.id,
        exam.id,
        score,
        exam.questions.length,
        currentAnswers,
        user.fullName,
        exam.title
      );
      // Clear the timer after a successful submit.
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      onFinish();
    } catch (err) {
      // The server rejects a second submission for the same exam with 409,
      // surfaced here as an "Exam already submitted" error.
      if (err && err.message === "Exam already submitted") {
        alert("You have already submitted this exam.");
        onFinish();
        return;
      }
      // Real failure (e.g. network): release the guard so the student can
      // submit again. The timer keeps running.
      submittedRef.current = false;
      setIsSubmitting(false);
      alert("Failed to save exam results. Please check your connection.");
    }
  };

  // Manual submit keeps using the form submit event.
  const handleSubmit = (e) => {
    e.preventDefault();
    submitExam(answers);
  };

  useEffect(() => {
    let mounted = true;
    async function loadRegs() {
      setRegsLoading(true);
      setRegsError(null);
      try {
        const regs = await RegistrationService.getRegistrationsByStudentId(user.id);
        if (!mounted) return;
        setRegistrations(regs || []);

        // Load exam details for each registration (one-by-one, not bulk updates)
        const examsList = [];
        for (const r of regs || []) {
          try {
            const ex = await ExamService.getExamById(r.examId);
            if (ex) examsList.push({ registration: r, exam: ex });
          } catch (e) {
            // ignore single exam load failures
            console.error('Failed loading exam for registration', r, e);
          }
        }

        if (mounted) setRegisteredExams(examsList);
      } catch (err) {
        console.error('Failed to load registrations', err);
        if (mounted) setRegsError('Failed to load your exams.');
      } finally {
        if (mounted) setRegsLoading(false);
      }
    }

    loadRegs();

    return () => { mounted = false; };
  }, [user.id]);

  // Start a countdown timer for the current exam only. Updates a single state (remainingSeconds).
  useEffect(() => {
    // initialize remaining seconds from exam.duration when exam changes
    setRemainingSeconds((exam.duration || 0) * 60);
    submittedRef.current = false;
    setIsSubmitting(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    timerRef.current = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [exam.id, exam.duration]);

  // Automatically submit when the countdown reaches 0. This effect re-runs
  // whenever remainingSeconds changes, so when it hits 0 it reads the latest
  // answers from the current render (no stale closure). The submittedRef guard
  // keeps it from firing more than once, and the duration check avoids an
  // instant submit for exams that have no real duration.
  useEffect(() => {
    if ((exam.duration || 0) > 0 && remainingSeconds === 0 && !submittedRef.current) {
      alert("Time is up. Your exam will be submitted automatically.");
      submitExam(answers);
    }
  }, [remainingSeconds]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="page-card" style={{ maxWidth: '850px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px' }}>
        <h2 style={{ marginBottom: '8px' }}>{exam.title}</h2>
        <p style={{ color: '#64748b', fontSize: '1.1rem' }}>{exam.description}</p>
        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '0.9rem', color: '#64748b', flexWrap: 'wrap' }}>
          <span>Duration: <strong>{exam.duration} mins</strong></span>
          <span>Questions: <strong>{exam.questions.length}</strong></span>
          <span>Student: <strong>{user.fullName}</strong></span>
          <span>Student ID: <strong>{user.id}</strong></span>
          <span>Time Remaining: <strong>{formatTime(remainingSeconds)}</strong></span>
        </div>

        <div style={{ marginTop: '18px', textAlign: 'left', maxWidth: '700px', marginLeft: 'auto', marginRight: 'auto' }}>
          <h4 style={{ margin: '6px 0' }}>Your Exams</h4>
          {regsLoading ? (
            <p style={{ color: '#64748b' }}>Loading your exams...</p>
          ) : regsError ? (
            <p style={{ color: '#dc2626' }}>{regsError}</p>
          ) : registeredExams.length === 0 ? (
            <p style={{ color: '#64748b' }}>You have no registered exams.</p>
          ) : (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {registeredExams.map((re) => (
                <div key={re.exam.id} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '12px', background: re.exam.id === exam.id ? '#eef2ff' : 'white' }}>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{re.exam.title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>ID: {re.exam.id} {re.exam.id === exam.id && <span style={{ fontWeight: 800, color: '#0ea5e9' }}>(Current)</span>}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {exam.questions.map((question, index) => (
          <div key={question.id} className="question-block" style={{ marginBottom: '30px', padding: '25px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '20px' }}>
              <span style={{ color: '#4f46e5', marginRight: '10px' }}>{index + 1}.</span>
              {question.text}
              <span style={{ marginLeft: '10px', fontSize: '0.7rem', fontWeight: 600, color: '#4338ca', background: '#eef2ff', padding: '2px 8px', borderRadius: '999px', verticalAlign: 'middle' }}>
                {(question.type || 'multiple_choice') === 'true_false' ? 'True / False' : 'Multiple Choice'}
              </span>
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
          <button type="submit" disabled={isSubmitting} style={{ width: '100%', maxWidth: '300px', padding: '15px', fontSize: '1.1rem', opacity: isSubmitting ? 0.6 : 1 }}>
            {isSubmitting ? 'Submitting...' : 'Submit My Answers'}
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
