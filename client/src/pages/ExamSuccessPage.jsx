import { useEffect, useState } from 'react';

function ExamSuccessPage({ onGoHome, onLogout }) {
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    const redirect = setTimeout(() => {
      onGoHome();
    }, 5000);

    return () => {
      clearInterval(timer);
      clearTimeout(redirect);
    };
  }, [onGoHome]);

  return (
    <div className="page-card" style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ 
        width: '100px', 
        height: '100px', 
        backgroundColor: '#ecfdf5', 
        borderRadius: '50%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        margin: '0 auto 30px'
      }}>
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>

      <h2 style={{ fontSize: '2rem', marginBottom: '15px' }}>Exam Submitted!</h2>
      <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '40px' }}>
        Your answers have been saved successfully. Well done for completing the exam!
      </p>

      <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '16px', marginBottom: '40px' }}>
        <p style={{ margin: 0, fontWeight: '600', color: '#4f46e5' }}>
          Redirecting to dashboard in {seconds} seconds...
        </p>
      </div>

      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
        <button onClick={onGoHome} style={{ padding: '12px 30px' }}>
          Return to Dashboard
        </button>
        <button onClick={onLogout} className="secondary" style={{ padding: '12px 30px', backgroundColor: '#ff4444', color: 'white' }}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default ExamSuccessPage;
