import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TeacherDashboard from '../TeacherDashboard';
import MockApiService from '../../services/MockApiService';

vi.mock('../../services/MockApiService');

describe('TeacherDashboard Component', () => {
  const mockUser = { id: 1, fullName: 'Test Teacher' };

  it('renders welcome message and courses', async () => {
    const mockCourses = [
      { id: 1, title: 'Course 1', description: 'Desc 1', getStudentCount: () => 5 }
    ];
    vi.mocked(MockApiService.getCoursesByTeacherId).mockReturnValue(mockCourses);

    render(<TeacherDashboard user={mockUser} />);

    await waitFor(() => {
        expect(screen.queryByText(/Loading dashboard/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.getByText(/Test Teacher/i)).toBeInTheDocument();
    // Use getAllByText and check the first one or just expect it to be in the document
    expect(screen.getAllByText('Course 1')[0]).toBeInTheDocument();
    expect(screen.getByText(/5 Students Enrolled/i)).toBeInTheDocument();
  });

  it('renders "You haven\'t created any exams yet" when teacher has no exams', async () => {
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([])
    });

    vi.mocked(MockApiService.getCoursesByTeacherId).mockReturnValue([]);

    render(<TeacherDashboard user={mockUser} />);

    await waitFor(() => {
        expect(screen.queryByText(/Loading dashboard/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText(/You haven't created any exams yet/i)).toBeInTheDocument();
    
    global.fetch = originalFetch;
  });
});
