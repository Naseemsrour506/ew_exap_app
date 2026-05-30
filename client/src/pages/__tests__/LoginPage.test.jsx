import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LoginPage from '../LoginPage';
import AuthService from '../../services/AuthService';
import NotifyService from '../../services/NotifyService';

vi.mock('../../services/AuthService');
vi.mock('../../services/NotifyService');

describe('LoginPage Component', () => {
  const mockOnLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form', () => {
    render(<LoginPage onLogin={mockOnLogin} />);
    expect(screen.getByRole('heading', { name: /Login/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });

  it('calls onLogin when credentials are correct', () => {
    const mockUser = { id: 1, fullName: 'Test User' };
    vi.mocked(AuthService.login).mockReturnValue(mockUser);

    render(<LoginPage onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@test.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password' } });
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    expect(AuthService.login).toHaveBeenCalledWith('test@test.com', 'password');
    expect(NotifyService.success).toHaveBeenCalledWith('Login successful');
    expect(mockOnLogin).toHaveBeenCalledWith(mockUser);
  });

  it('shows error message when credentials are wrong', () => {
    vi.mocked(AuthService.login).mockReturnValue(null);

    render(<LoginPage onLogin={mockOnLogin} />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'wrong@test.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    expect(AuthService.login).toHaveBeenCalled();
    expect(NotifyService.error).toHaveBeenCalledWith('Wrong email or password');
    expect(mockOnLogin).not.toHaveBeenCalled();
  });
});
