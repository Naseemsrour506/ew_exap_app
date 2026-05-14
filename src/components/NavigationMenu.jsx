function NavigationMenu({ currentPage, setCurrentPage, currentUser, onLogout }) {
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

      {currentUser && (
        <button onClick={onLogout}>
          Logout
        </button>
      )}
    </nav>
  );
}

export default NavigationMenu;