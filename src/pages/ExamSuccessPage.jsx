function ExamSuccessPage({ onGoHome, onLogout }) {
  return (
    <div className="page-card" style={{ textAlign: 'center' }}>
      <h2>Thank You!</h2>
      <p>Your exam has been submitted successfully.</p>
      <p>Good luck!</p>
      
      <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
        <button onClick={onGoHome}>Go to Home Page</button>
        <button onClick={onLogout} style={{ backgroundColor: '#ff4444', color: 'white' }}>Logout</button>
      </div>
    </div>
  );
}

export default ExamSuccessPage;
