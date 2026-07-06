import { useState } from 'react';
import CourseService from '../services/CourseService';
import NotifyService from '../services/NotifyService';

function CreateCoursePage({ onCancel, onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      NotifyService.error('Course title is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      // teacher_id is stamped by the backend from the JWT (current teacher).
      await CourseService.createCourse(title.trim(), description.trim());
      NotifyService.success('Course created successfully!');
      onCreated();
    } catch (err) {
      NotifyService.error(err.message || 'Failed to create course. Is the backend running?');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-card" style={{ maxWidth: '640px' }}>
      <div className="page-header centered">
        <h2>Create New Course</h2>
        <p className="subtitle">
          Add a course you teach. Students will be able to find and join it from the Find &amp; Join Courses page.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Course Title</label>
          <input
            type="text"
            placeholder="e.g. React Basics"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this course about?"
            style={{ width: '100%', minHeight: '100px' }}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="success grow" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Course'}
          </button>
          <button type="button" onClick={onCancel} className="secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default CreateCoursePage;
