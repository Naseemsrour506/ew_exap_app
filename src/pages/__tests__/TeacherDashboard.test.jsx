import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TeacherDashboard from '../TeacherDashboard';
import MockApiService from '../../services/MockApiService';

vi.mock('../../services/MockApiService');

describe('TeacherDashboard Component', () => {
  const mockUser = { id: 1, fullName: 'Test Teacher' };

  it('renders welcome message and courses', () => {
    const mockCourses = [
      { id: 1, title: 'Course 1', description: 'Desc 1', getStudentCount: () => 5 }
    ];
    vi.mocked(MockApiService.getCoursesByTeacherId).mockReturnValue(mockCourses);

    render(<TeacherDashboard user={mockUser} />);

    expect(screen.getByText(/Welcome, Test Teacher/i)).toBeInTheDocument();
    expect(screen.getByText('Course 1')).toBeInTheDocument();
    expect(screen.getByText(/Students count: 5/i)).toBeInTheDocument();
  });

  it('renders "No courses found" when teacher has no courses', () => {
    vi.mocked(MockApiService.getCoursesByTeacherId).mockReturnValue([]);

    render(<TeacherDashboard user={mockUser} />);

    expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
  });
});
