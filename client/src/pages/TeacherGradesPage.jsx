import { useState, useEffect } from 'react';
import ResultService from '../services/ResultService';
import NotifyService from '../services/NotifyService';

function TeacherGradesPage({ user, initialPublishedFilter }) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  // Publish-status filter. Can be pre-set from the Teacher Dashboard stat cards
  // ('all' | 'published' | 'unpublished').
  const [publishedFilter, setPublishedFilter] = useState(initialPublishedFilter || 'all');

  useEffect(() => {
    setPublishedFilter(initialPublishedFilter || 'all');
  }, [initialPublishedFilter]);

  const handleTogglePublish = async (result) => {
    try {
      const updated = await ResultService.publishResult(result.id, !result.published);
      setResults((prev) =>
        prev.map((r) => (r.id === result.id ? { ...r, published: updated.published } : r))
      );
      NotifyService.success(updated.published ? 'Result published' : 'Result unpublished');
    } catch (err) {
      NotifyService.error('Failed to update publish status');
    }
  };

  useEffect(() => {
    async function loadResults() {
      try {
        setIsLoading(true);
        const data = await ResultService.getResultsByTeacherId(user.id);
        setResults(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error loading teacher results:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadResults();
  }, [user.id]);

  const safeResults = Array.isArray(results) ? results : [];
  const filteredResults = safeResults.filter(r => {
    const matchesSearch =
      r.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.examTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPublished =
      publishedFilter === 'all' ||
      (publishedFilter === 'published' && r.published === true) ||
      (publishedFilter === 'unpublished' && r.published !== true);
    return matchesSearch && matchesPublished;
  });

  if (isLoading) return <div className="page-card"><p>Loading student results...</p></div>;

  return (
    <div className="page-card" style={{ maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2>Student Results</h2>
          <p style={{ color: '#64748b' }}>Monitor performance and scores across all your exams.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ width: '180px' }}>
            <select value={publishedFilter} onChange={(e) => setPublishedFilter(e.target.value)}>
              <option value="all">All Results</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
          </div>
          <div style={{ width: '300px' }}>
            <input
              type="text"
              placeholder="Search student or exam..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredResults.length === 0 ? (
        <div style={{ padding: '60px', border: '2px dashed #e2e8f0', borderRadius: '24px', textAlign: 'center' }}>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>No results found.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Date</th>
                <th>Feedback</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((result) => {
                const percentage = Math.round((result.score / result.totalQuestions) * 100);
                const isPassing = percentage >= 60;

                return (
                  <tr key={result.id}>
                    <td><strong>{result.studentName}</strong></td>
                    <td>{result.examTitle}</td>
                    <td>{result.score} / {result.totalQuestions}</td>
                    <td>
                      <span className={`status-badge`} style={{ 
                        background: isPassing ? '#dcfce7' : '#fee2e2',
                        color: isPassing ? '#15803d' : '#991b1b'
                      }}>
                        {percentage}%
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{new Date(result.date).toLocaleDateString()}</td>
                    <td style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {result.feedback}
                    </td>
                    <td>
                      <span className="status-badge" style={{
                        background: result.published ? '#dcfce7' : '#fef9c3',
                        color: result.published ? '#15803d' : '#854d0e'
                      }}>
                        {result.published ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleTogglePublish(result)}
                        style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: result.published ? '#64748b' : '#10b981' }}
                      >
                        {result.published ? 'Unpublish' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TeacherGradesPage;
