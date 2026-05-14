import User from './User';

class Teacher extends User {
  constructor(id, fullName, email, password, courses = []) {
    super(id, fullName, email, password, 'teacher');
    this.courses = courses;
  }

  getCourses() {
    return this.courses;
  }
}

export default Teacher;