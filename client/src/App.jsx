import { useState } from 'react';
import './styles/App.css';

import AuthService from './services/AuthService';
import ConfigurationService from './services/ConfigurationService';
import TeacherExamsPage from './pages/TeacherExamsPage';
import CreateExamPage from './pages/CreateExamPage';
import StudentExamsPage from './pages/StudentExamsPage';
import StudentGradesPage from './pages/StudentGradesPage';
import TakeExamPage from './pages/TakeExamPage';
import ExamSuccessPage from './pages/ExamSuccessPage';
import NavigationMenu from './components/NavigationMenu';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherGradesPage from './pages/TeacherGradesPage';
import AvailableCoursesPage from './pages/AvailableCoursesPage';

function App() {
  const [currentUser, setCurrentUser] = useState(AuthService.getCurrentUser());
  const [currentPage, setCurrentPage] = useState('login');
  const [currentExam, setCurrentExam] = useState(null);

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
    setCurrentExam(null);
  }

  function handleBeginExam(exam) {
    setCurrentExam(exam);
    setCurrentPage('takeExam');
  }

  function handleFinishExam() {
    setCurrentPage('examSuccess');
  }

  function handleGoHome() {
    if (currentUser.role === 'teacher') {
      setCurrentPage('teacher');
    } else {
      setCurrentPage('student');
    }
    setCurrentExam(null);
  }

  function refreshUser() {
    const updatedUser = AuthService.getCurrentUser();
    setCurrentUser(updatedUser);
  }

function renderPage() {
  if (currentPage === 'register') {
    return <RegisterPage />;
  }

  if (currentPage === 'student' && currentUser) {
    return (
      <StudentDashboard 
        user={currentUser} 
        onViewExams={() => setCurrentPage('studentExams')} 
        onBrowseCourses={() => setCurrentPage('browseCourses')}
      />
    );
  }

  if (currentPage === 'browseCourses' && currentUser) {
    return (
      <AvailableCoursesPage 
        user={currentUser} 
        onBack={() => setCurrentPage('student')} 
        onCourseJoined={refreshUser}
      />
    );
  }

  if (currentPage === 'studentExams' && currentUser) {
    return <StudentExamsPage user={currentUser} onBeginExam={handleBeginExam} />;
  }

  if (currentPage === 'studentGrades' && currentUser) {
    return <StudentGradesPage user={currentUser} />;
  }

  if (currentPage === 'takeExam' && currentUser && currentExam) {
    return <TakeExamPage exam={currentExam} user={currentUser} onFinish={handleFinishExam} />;
  }

  if (currentPage === 'examSuccess' && currentUser) {
    return <ExamSuccessPage onGoHome={handleGoHome} onLogout={handleLogout} />;
  }

  if (currentPage === 'teacher' && currentUser) {
    return <TeacherDashboard user={currentUser} />;
  }

  if (currentPage === 'teacherExams' && currentUser) {
    return <TeacherExamsPage user={currentUser} onOpenCreate={() => setCurrentPage('createExam')} />;
  }

  if (currentPage === 'createExam' && currentUser) {
    return <CreateExamPage user={currentUser} onCancel={() => setCurrentPage('teacherExams')} onCreated={() => setCurrentPage('teacherExams')} />;
  }

  if (currentPage === 'teacherGrades' && currentUser) {
    return <TeacherGradesPage user={currentUser} />;
  }

  return <LoginPage onLogin={handleLogin} />;
}  return (
    <div className="app">
      <h1>{ConfigurationService.getAppName()}</h1>

      {currentPage !== 'takeExam' && currentPage !== 'examSuccess' && (
        <NavigationMenu
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}

      {renderPage()}
    </div>
  );
}

export default App;