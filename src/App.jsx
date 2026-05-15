import { useState } from 'react';
import './App.css';

import AuthService from './services/AuthService';
import ConfigurationService from './services/ConfigurationService';
import TeacherExamsPage from './pages/TeacherExamsPage';
import StudentExamsPage from './pages/StudentExamsPage';
import NavigationMenu from './components/NavigationMenu';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';

function App() {
  const [currentUser, setCurrentUser] = useState(AuthService.getCurrentUser());
  const [currentPage, setCurrentPage] = useState('login');

  function handleLogin(user) {
    setCurrentUser(user);

    if (user.role === 'teacher') {
      setCurrentPage('teacher');
    } else {
      setCurrentPage('student');
    }
  }

  function handleLogout() {
    AuthService.logout();
    setCurrentUser(null);
    setCurrentPage('login');
  }

function renderPage() {
  if (currentPage === 'register') {
    return <RegisterPage />;
  }

  if (currentPage === 'student' && currentUser) {
    return <StudentDashboard user={currentUser} />;
  }

  if (currentPage === 'studentExams' && currentUser) {
    return <StudentExamsPage user={currentUser} />;
  }

  if (currentPage === 'teacher' && currentUser) {
    return <TeacherDashboard user={currentUser} />;
  }

  if (currentPage === 'teacherExams' && currentUser) {
    return <TeacherExamsPage user={currentUser} />;
  }

  return <LoginPage onLogin={handleLogin} />;
}  return (
    <div className="app">
      <h1>{ConfigurationService.getAppName()}</h1>

      <NavigationMenu
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {renderPage()}
    </div>
  );
}

export default App;