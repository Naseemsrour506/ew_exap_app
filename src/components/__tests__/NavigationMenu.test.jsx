import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import NavigationMenu from '../NavigationMenu';

describe('NavigationMenu Component', () => {
  const mockSetCurrentPage = vi.fn();
  const mockOnLogout = vi.fn();

  it('renders login and register buttons when no user is logged in', () => {
    render(
      <NavigationMenu 
        currentPage="login" 
        setCurrentPage={mockSetCurrentPage} 
        currentUser={null} 
        onLogout={mockOnLogout} 
      />
    );

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });

  it('renders student navigation when student is logged in', () => {
    const student = { role: 'student' };
    render(
      <NavigationMenu 
        currentPage="student" 
        setCurrentPage={mockSetCurrentPage} 
        currentUser={student} 
        onLogout={mockOnLogout} 
      />
    );

    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
    expect(screen.getByText('My Exams')).toBeInTheDocument();
    expect(screen.getByText('My Grades')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('renders teacher navigation when teacher is logged in', () => {
    const teacher = { role: 'teacher' };
    render(
      <NavigationMenu 
        currentPage="teacher" 
        setCurrentPage={mockSetCurrentPage} 
        currentUser={teacher} 
        onLogout={mockOnLogout} 
      />
    );

    expect(screen.getByText('Teacher Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Manage Exams')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('calls setCurrentPage when a nav button is clicked', () => {
    render(
      <NavigationMenu 
        currentPage="login" 
        setCurrentPage={mockSetCurrentPage} 
        currentUser={null} 
        onLogout={mockOnLogout} 
      />
    );

    fireEvent.click(screen.getByText('Register'));
    expect(mockSetCurrentPage).toHaveBeenCalledWith('register');
  });

  it('calls onLogout when logout button is clicked', () => {
    const user = { role: 'student' };
    render(
      <NavigationMenu 
        currentPage="student" 
        setCurrentPage={mockSetCurrentPage} 
        currentUser={user} 
        onLogout={mockOnLogout} 
      />
    );

    fireEvent.click(screen.getByText('Logout'));
    expect(mockOnLogout).toHaveBeenCalled();
  });
});
