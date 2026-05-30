import { useState } from 'react';
import NotifyService from '../services/NotifyService';

function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');

  function handleRegister(event) {
    event.preventDefault();

    NotifyService.info(
      `Register request created for ${fullName} as ${role}`
    );

    setFullName('');
    setEmail('');
    setRole('student');
  }

  return (
    <div className="page-card">
      <h2>Register</h2>

      <form onSubmit={handleRegister}>
        <div className="form-group">
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Full name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="email@example.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="role">Role</label>
          <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default RegisterPage;