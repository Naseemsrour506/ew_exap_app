import { users, courses } from '../data/mockData';

class MockApiService {
  static getUsers() {
    return users;
  }

  static getCourses() {
    return courses;
  }

  static findUserByEmail(email) {
    return users.find((user) => user.email === email);
  }

  static findUserById(id) {
    return users.find((user) => user.id === id);
  }

  static getCoursesByStudentId(studentId) {
    return courses.filter((course) => course.studentIds.includes(studentId));
  }

  static getCoursesByTeacherId(teacherId) {
    return courses.filter((course) => course.teacherId === teacherId);
  }
}

export default MockApiService;