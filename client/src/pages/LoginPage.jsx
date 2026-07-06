import { useState } from 'react';
import AuthService from '../services/AuthService';
import NotifyService from '../services/NotifyService';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleLogin(event) {
    event.preventDefault();

    const user = await AuthService.login(email, password);

    if (!user) {
      NotifyService.error('Wrong email or password');
      return;
    }

    NotifyService.success('Login successful');
    onLogin(user);
  }

  return (
    <div className="page-card auth-card">
      <div className="page-header centered">
        <h2>Welcome back</h2>
        <p className="subtitle">Sign in to continue to your dashboard.</p>
      </div>

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@test.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="123456"
          />
        </div>

        <button type="submit">Login</button>
      </form>

      <p className="hint">
        Don't have an account yet? Use the Register tab to create one.
      </p>
    </div>
  );
}

export default LoginPage;