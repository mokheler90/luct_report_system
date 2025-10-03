import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/'); // Redirect to home page after logout
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (!user) {
    return null;
  }

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'lecturer': return 'badge-lecturer';
      case 'student': return 'badge-student';
      case 'prl': return 'badge-prl';
      case 'pl': return 'badge-pl';
      default: return 'badge-secondary';
    }
  };

  const isActiveRoute = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container-fluid">
        {/* Brand with Home Link */}
        <div className="d-flex align-items-center">
          <Link className="navbar-brand fw-bold me-3" to="/dashboard">
            🎓 LUCT Reporting System
          </Link>
          <button 
            className="btn btn-outline-light btn-sm me-2"
            onClick={handleGoHome}
            title="Go to Home Page"
          >
            <i className="bi bi-house me-1"></i>
            Home
          </button>
        </div>

        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActiveRoute('/dashboard')}`} 
                to="/dashboard"
              >
                <i className="bi bi-speedometer2 me-1"></i>
                Dashboard
              </Link>
            </li>
            
            {user.role === 'lecturer' && (
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActiveRoute('/reports/new')}`} 
                  to="/reports/new"
                >
                  <i className="bi bi-plus-circle me-1"></i>
                  New Report
                </Link>
              </li>
            )}
            
            <li className="nav-item">
              <Link 
                className={`nav-link ${isActiveRoute('/reports')}`} 
                to="/reports"
              >
                <i className="bi bi-file-text me-1"></i>
                View Reports
              </Link>
            </li>

            {user.role === 'pl' && (
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActiveRoute('/courses')}`} 
                  to="/courses"
                >
                  <i className="bi bi-book me-1"></i>
                  Course Management
                </Link>
              </li>
            )}

            {(user.role === 'prl' || user.role === 'pl') && (
              <li className="nav-item">
                <Link 
                  className={`nav-link ${isActiveRoute('/monitoring')}`} 
                  to="/monitoring"
                >
                  <i className="bi bi-graph-up me-1"></i>
                  Monitoring
                </Link>
              </li>
            )}
          </ul>

          <ul className="navbar-nav">
            <li className="nav-item dropdown">
              <a 
                className="nav-link dropdown-toggle" 
                href="#" 
                id="navbarDropdown" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i className="bi bi-person-circle me-1"></i>
                {user.name}
                <span className={`badge badge-role ${getRoleBadgeClass(user.role)} ms-2`}>
                  {user.role.toUpperCase()}
                </span>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <span className="dropdown-item-text">
                    <small className="text-muted">Signed in as</small><br/>
                    <strong>{user.name}</strong>
                  </span>
                </li>
                <li>
                  <span className="dropdown-item-text">
                    <small className="text-muted">Role</small><br/>
                    <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </span>
                </li>
                {user.faculty && (
                  <li>
                    <span className="dropdown-item-text">
                      <small className="text-muted">Faculty</small><br/>
                      {user.faculty}
                    </span>
                  </li>
                )}
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button 
                    className="dropdown-item"
                    onClick={handleGoHome}
                  >
                    <i className="bi bi-house me-2"></i>
                    Go to Home Page
                  </button>
                </li>
                <li>
                  <button 
                    className="dropdown-item text-danger" 
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;