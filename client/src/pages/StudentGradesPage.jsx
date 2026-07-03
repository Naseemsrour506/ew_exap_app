import { useState, useEffect } from 'react';
import ResultService from '../services/ResultService';

function StudentGradesPage({ user }) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
  async function loadResults() {
    try {
      // מתחילים טעינה של ציוני הסטודנט
      setIsLoading(true);

      // מביאים את כל התוצאות של הסטודנט המחובר לפי user.id
      const data = await ResultService.getResultsByStudentId(user.id);

      // הפיד מחזיר עכשיו גם תוצאות שטרם פורסמו (כדי לזהות מבחנים שהוגשו).
      // בדף הציונים מציגים רק תוצאות שפורסמו על ידי המורה.
      const publishedOnly = Array.isArray(data)
        ? data.filter((r) => r.published)
        : [];

      // מוודאים שהמידע שחזר הוא באמת מערך
      // אם כן נשמור אותו ב-state, ואם לא נשים מערך ריק כדי למנוע קריסה
      setResults(publishedOnly);
    } catch (error) {
      // במקרה של שגיאה מדפיסים אותה ל-console בשביל debugging
      console.error("Error loading results:", error);
    } finally {
      // בסיום הטעינה, גם אם הצליח וגם אם נכשל, מכבים loading
      setIsLoading(false);
    }
  }

  // מפעילים את טעינת הציונים כאשר הדף נטען או כאשר user.id משתנה
  loadResults();
}, [user.id]);
  if (isLoading) return <div className="page-card"><p>Loading your grades...</p></div>;

  return (
    <div className="page-card">
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2>Your Performance</h2>
        <p style={{ color: '#64748b' }}>Review your scores and feedback for completed exams.</p>
      </div>
      
      {results.length === 0 ? (
        <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>You haven't completed any exams yet.</p>
        </div>
      ) : (
        <div className="grades-list">
          {results.map((result) => {
            const percentage = Math.round((result.score / result.totalQuestions) * 100);
            const isPassing = percentage >= 60;

            return (
              <div key={result.id} className="exam-item" style={{ marginBottom: '20px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.25rem' }}>{result.examTitle || 'Exam Result'}</h3>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Completed on: {new Date(result.date).toLocaleDateString()}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: '800', color: isPassing ? '#10b981' : '#ef4444' }}>
                      {percentage}%
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: isPassing ? '#10b981' : '#ef4444' }}>
                      {isPassing ? 'Passed' : 'Needs Improvement'}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '5px' }}>
                    <span>Score: <strong>{result.score} / {result.totalQuestions}</strong></span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${percentage}%`, 
                      height: '100%', 
                      background: isPassing ? '#10b981' : '#ef4444',
                      transition: 'width 0.5s ease-out'
                    }}></div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#4b5563' }}>
                    <strong>Feedback:</strong> {result.feedback}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StudentGradesPage;
