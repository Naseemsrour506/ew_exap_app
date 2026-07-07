import { useState } from 'react';
import './styles/App.css';

import AuthService from './services/AuthService';
import StorageService from './services/StorageService';
import ConfigurationService from './services/ConfigurationService';
import TeacherExamsPage from './pages/TeacherExamsPage';
import CreateExamPage from './pages/CreateExamPage';
import CreateCoursePage from './pages/CreateCoursePage';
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
  const [currentPage, setCurrentPage] = useState(() => {
    const savedPage = StorageService.get('currentPage');
    if (savedPage && AuthService.isLoggedIn()) {
      return savedPage;
    }
    const user = AuthService.getCurrentUser();
    if (user) {
      return user.role === 'teacher' ? 'teacher' : 'student';
    }
    return 'login';
  });
  const [currentExam, setCurrentExam] = useState(() => StorageService.get('currentExam'));

  // Filters the Teacher Dashboard stat cards pass to the target pages when
  // clicked (e.g. "Drafts" card -> Manage Exams filtered to draft exams).
  const [teacherExamFilter, setTeacherExamFilter] = useState('all');
  const [teacherGradesFilter, setTeacherGradesFilter] = useState('all');
  // Course pre-filter for Manage Exams (clicking a course focuses that course).
  const [teacherCourseFilter, setTeacherCourseFilter] = useState('all');

  // Filter the Student Dashboard stat cards pass to the exams page when clicked
  // (e.g. "Registered Exams" card -> My Exams filtered to registered exams).
  const [studentExamFilter, setStudentExamFilter] = useState('all');

  const changePage = (page) => {
    setCurrentPage(page);
    StorageService.save('currentPage', page);
  };

  // Navigation from the top menu should always show the unfiltered page,
  // so reset the dashboard-driven filters before navigating.
  const handleNavSelect = (page) => {
    setTeacherExamFilter('all');
    setTeacherGradesFilter('all');
    setTeacherCourseFilter('all');
    setStudentExamFilter('all');
    changePage(page);
  };

  // Dashboard stat cards navigate to a page with a specific filter applied.
  // Status cards are cross-course, so they reset the course filter to 'all'.
  const goToTeacherExams = (status = 'all') => {
    setTeacherExamFilter(status);
    setTeacherCourseFilter('all');
    changePage('teacherExams');
  };

  // Clicking a course focuses Manage Exams on that course (all statuses).
  const goToTeacherExamsForCourse = (courseId) => {
    setTeacherCourseFilter(courseId || 'all');
    setTeacherExamFilter('all');
    changePage('teacherExams');
  };

  const goToTeacherGrades = (published = 'all') => {
    setTeacherGradesFilter(published);
    changePage('teacherGrades');
  };

  const goToStudentExams = (status = 'all') => {
    setStudentExamFilter(status);
    changePage('studentExams');
  };

  function handleLogin(user) {
    setCurrentUser(user);
    const initialPage = user.role === 'teacher' ? 'teacher' : 'student';
    changePage(initialPage);
  }

  function handleLogout() {
    AuthService.logout();
    StorageService.remove('currentPage');
    StorageService.remove('currentExam');
    setCurrentUser(null);
    setCurrentPage('login');
    setCurrentExam(null);
  }

  function handleBeginExam(exam) {
    setCurrentExam(exam);
    StorageService.save('currentExam', exam);
    changePage('takeExam');
  }

  function handleFinishExam() {
    StorageService.remove('currentExam');
    changePage('examSuccess');
  }

  function handleGoHome() {
    const homePage = currentUser.role === 'teacher' ? 'teacher' : 'student';
    changePage(homePage);
    setCurrentExam(null);
    StorageService.remove('currentExam');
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
        onViewExams={goToStudentExams}
        onViewGrades={() => changePage('studentGrades')}
        onBrowseCourses={() => changePage('browseCourses')}
      />
    );
  }

  if (currentPage === 'browseCourses' && currentUser) {
    return (
      <AvailableCoursesPage 
        user={currentUser} 
        onBack={() => changePage('student')} 
        onCourseJoined={refreshUser}
      />
    );
  }

  if (currentPage === 'studentExams' && currentUser) {
    return <StudentExamsPage user={currentUser} onBeginExam={handleBeginExam} initialStatusFilter={studentExamFilter} />;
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
    return (
      <TeacherDashboard
        user={currentUser}
        onViewExams={goToTeacherExams}
        onViewGrades={goToTeacherGrades}
        onCreateCourse={() => changePage('createCourse')}
        onViewCourseExams={goToTeacherExamsForCourse}
      />
    );
  }

  if (currentPage === 'createCourse' && currentUser) {
    return (
      <CreateCoursePage
        user={currentUser}
        onCancel={() => changePage('teacher')}
        onCreated={() => changePage('teacher')}
      />
    );
  }

  if (currentPage === 'teacherExams' && currentUser) {
    return <TeacherExamsPage user={currentUser} onOpenCreate={() => changePage('createExam')} initialStatusFilter={teacherExamFilter} initialCourseFilter={teacherCourseFilter} />;
  }

  if (currentPage === 'createExam' && currentUser) {
    return <CreateExamPage user={currentUser} onCancel={() => changePage('teacherExams')} onCreated={() => changePage('teacherExams')} />;
  }

  if (currentPage === 'teacherGrades' && currentUser) {
    return <TeacherGradesPage user={currentUser} initialPublishedFilter={teacherGradesFilter} />;
  }

  return <LoginPage onLogin={handleLogin} />;
}  return (
    <div className="app">
      <h1>{ConfigurationService.getAppName()}</h1>

      {currentPage !== 'takeExam' && currentPage !== 'examSuccess' && (
        <NavigationMenu
          currentPage={currentPage}
          setCurrentPage={handleNavSelect}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}

      {renderPage()}
    </div>
  );
}

export default App;