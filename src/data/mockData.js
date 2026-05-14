import Student from '../models/Student';
import Teacher from '../models/Teacher';
import Course from '../models/Course';

export const users = [
  new Teacher(1, 'Gadi Cohen', 'teacher@test.com', '123456', [1, 2]),

  new Student(2, 'Naseem Srour', 'student@test.com', '123456', [1]),
  new Student(3, 'Maya Levi', 'maya@test.com', '123456', [1, 2]),
  new Student(4, 'Omar Saleh', 'omar@test.com', '123456', [2]),
];

export const courses = [
  new Course(
    1,
    'React Basics',
    'Introduction to React components, props and state.',
    1,
    [2, 3]
  ),

  new Course(
    2,
    'JavaScript Advanced',
    'Advanced JavaScript concepts and project structure.',
    1,
    [3, 4]
  ),
];