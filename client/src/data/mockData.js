import Student from '../models/Student';
import Teacher from '../models/Teacher';
import Course from '../models/Course';
import Exam from '../models/Exam';
import Question from '../models/Question';

export const users = [
  // Teachers
  new Teacher("t1", 'Gadi Cohen', 'teacher@test.com', '123456', ["react-basics", "javascript-advanced"]),
  new Teacher("t2", 'Dalia Barak', 'dalia@test.com', '123456', []),

  // Students
  new Student("s1", 'Naseem Srour', 'student@test.com', '123456', ["react-basics"]),
  new Student("s2", 'Maya Levi', 'maya@test.com', '123456', ["react-basics", "javascript-advanced"]),
  new Student("s3", 'Omar Saleh', 'omar@test.com', '123456', ["javascript-advanced"]),
];

export const courses = [
  new Course(
    "react-basics",
    'React Basics',
    'Introduction to React components, props and state.',
    "t1", // teacherId
    ["s1", "s2"] // studentIds
  ),

  new Course(
    "javascript-advanced",
    'JavaScript Advanced',
    'Advanced JavaScript concepts and project structure.',
    "t1", // teacherId
    ["s2", "s3"] // studentIds
  ),
];

export const exams = [
  new Exam(
    "1",
    'React Basics Exam',
    'Basic exam about React components, props and state.',
    "react-basics",
    "t1",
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
    "2",
    'JavaScript Advanced Quiz',
    'Quiz about advanced JavaScript concepts.',
    "javascript-advanced",
    "t1",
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
    "3",
    'Closed React Practice',
    'Old practice exam that is already completed.',
    "react-basics",
    "t1",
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

  new Exam(
    "4",
    'Draft Exam',
    'A draft exam not yet visible to students.',
    "react-basics",
    "t1",
    'draft',
    [
      new Question(
        5,
        'Sample Question?',
        ['A', 'B', 'C', 'D'],
        0
      ),
    ],
    30,
    0
  ),
];
