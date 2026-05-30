import User from './User';

class Student extends User {
  constructor(id, fullName, email, password, courses = []) {
    super(id, fullName, email, password, 'student');
    this.courses = courses;
  }

  getCourses() {
    return this.courses;
  }
}

export default Student;