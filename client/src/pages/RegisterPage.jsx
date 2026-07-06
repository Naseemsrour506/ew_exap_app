import { useState } from 'react';
import NotifyService from '../services/NotifyService';
import AuthService from '../services/AuthService';

function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');

  async function handleRegister(event) {
    event.preventDefault();

    const result = await AuthService.register(fullName, email, password, role);

    if (result.success) {
      NotifyService.success(`User ${fullName} registered successfully! You can now login.`);
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('student');
    } else {
      NotifyService.error(result.message || "Registration failed");
    }
  }

  return (
    <div className="page-card auth-card">
      <div className="page-header centered">
        <h2>Create your account</h2>
        <p className="subtitle">Register as a student or teacher to get started.</p>
      </div>

      <form onSubmit={handleRegister}>
        <div className="form-group">
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Full name"
            required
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
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            required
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