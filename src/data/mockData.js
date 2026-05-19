import Student from '../models/Student';
import Teacher from '../models/Teacher';
import Course from '../models/Course';
import Exam from '../models/Exam';
import Question from '../models/Question';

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

export const exams = [
  new Exam(
    1,
    'React Basics Exam',
    'Basic exam about React components, props and state.',
    1,
    1,
    'registration_open',
    [
      new Question(
        1,
        'What is React mainly used for?',
        ['Database management', 'Building user interfaces', 'Operating systems', 'File compression'],
        1
      ),
      new Question(
        2,
        'What is a component in React?',
        ['A reusable UI part', 'A database table', 'A CSS file only', 'A server request'],
        0
      ),
    ],
    30, // maxStudents
    12  // registeredCount
  ),

  new Exam(
    2,
    'JavaScript Advanced Quiz',
    'Quiz about advanced JavaScript concepts.',
    2,
    1,
    'scheduled',
    [
      new Question(
        3,
        'What does filter return?',
        ['A single item', 'A new filtered array', 'The first matching item', 'Nothing'],
        1
      ),
    ],
    20,
    0
  ),

  new Exam(
    3,
    'Closed React Practice',
    'Old practice exam that is already completed.',
    1,
    1,
    'completed',
    [
      new Question(
        4,
        'What does useState do?',
        ['Stores component state', 'Deletes components', 'Creates CSS', 'Runs Git commands'],
        0
      ),
    ],
    50,
    50 // Full
  ),
];