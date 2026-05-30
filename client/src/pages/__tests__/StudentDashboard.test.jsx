import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import StudentDashboard from '../StudentDashboard';
import MockApiService from '../../services/MockApiService';
import ExamService from '../../services/ExamService';

vi.mock('../../services/MockApiService');
vi.mock('../../services/ExamService');

describe('StudentDashboard Component', () => {
  const mockUser = { id: 2, fullName: 'Test Student' };
  const mockOnViewExams = vi.fn();

  it('renders welcome message and course with exam button', () => {
    const mockCourses = [{ id: 101, title: 'React 101', description: 'Basics' }];
    vi.mocked(MockApiService.getCoursesByStudentId).mockReturnValue(mockCourses);
    vi.mocked(ExamService.getAvailableExamsForStudent).mockReturnValue([{ id: 1 }]);

    render(<StudentDashboard user={mockUser} onViewExams={mockOnViewExams} />);

    expect(screen.getByText(/Welcome, Test Student/i)).toBeInTheDocument();
    expect(screen.getByText('React 101')).toBeInTheDocument();
    
    const examButton = screen.getByRole('button', { name: /Go to Exams/i });
    expect(examButton).toBeInTheDocument();
    
    fireEvent.click(examButton);
    expect(mockOnViewExams).toHaveBeenCalled();
  });

  it('renders "No courses found" when student has no courses', () => {
    vi.mocked(MockApiService.getCoursesByStudentId).mockReturnValue([]);

    render(<StudentDashboard user={mockUser} onViewExams={mockOnViewExams} />);

    expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
  });
});
