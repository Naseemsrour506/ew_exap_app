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
      <h2>Login</h2>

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
        Try: student@test.com / 123456 or teacher@test.com / 123456
      </p>
    </div>
  );
}

export default LoginPage;