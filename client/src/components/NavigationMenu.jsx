function NavigationMenu({ currentPage, setCurrentPage, currentUser, onLogout }) {
  if (!currentUser) {
    return (
      <nav className="nav-menu">
        <button
          className={currentPage === 'login' ? 'active' : ''}
          onClick={() => setCurrentPage('login')}
        >
          Login
        </button>
        <button
          className={currentPage === 'register' ? 'active' : ''}
          onClick={() => setCurrentPage('register')}
        >
          Register
        </button>
      </nav>
    );
  }

  return (
    <nav className="nav-menu">
      {currentUser.role === 'student' ? (
        <>
          <button
            className={currentPage === 'student' ? 'active' : ''}
            onClick={() => setCurrentPage('student')}
          >
            Dashboard
          </button>
          <button
            className={currentPage === 'studentExams' ? 'active' : ''}
            onClick={() => setCurrentPage('studentExams')}
          >
            My Exams
          </button>
          <button
            className={currentPage === 'studentGrades' ? 'active' : ''}
            onClick={() => setCurrentPage('studentGrades')}
          >
            My Grades
          </button>
        </>
      ) : (
        <>
          <button
            className={currentPage === 'teacher' ? 'active' : ''}
            onClick={() => setCurrentPage('teacher')}
          >
            Dashboard
          </button>
          <button
            className={currentPage === 'teacherExams' ? 'active' : ''}
            onClick={() => setCurrentPage('teacherExams')}
          >
            Manage Exams
          </button>
          <button
            className={currentPage === 'teacherGrades' ? 'active' : ''}
            onClick={() => setCurrentPage('teacherGrades')}
          >
            View Scores
          </button>
        </>
      )}
      
      <button onClick={onLogout}>
        Logout
      </button>
    </nav>
  );
}

export default NavigationMenu;
