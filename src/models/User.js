class User {
  constructor(id, fullName, email, password, role) {
    this.id = id;
    this.fullName = fullName;
    this.email = email;
    this.password = password;
    this.role = role;
  }

  getDisplayName() {
    return this.fullName;
  }

  isTeacher() {
    return this.role === 'teacher';
  }

  isStudent() {
    return this.role === 'student';
  }
}

export default User;