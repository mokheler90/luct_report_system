import React from 'react';
import { useAuth } from '../context/AuthContext';
import LecturerDashboard from '../components/Dashboard/LecturerDashboard';
import StudentDashboard from '../components/Dashboard/StudentDashboard';
import PRLDashboard from '../components/Dashboard/PRLDashboard';
import PLDashboard from '../components/Dashboard/PLDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch(user.role) {
      case 'lecturer':
        return <LecturerDashboard />;
      case 'student':
        return <StudentDashboard />;
      case 'prl':
        return <PRLDashboard />;
      case 'pl':
        return <PLDashboard />;
      default:
        return (
          <div className="alert alert-danger">
            Invalid user role. Please contact administrator.
          </div>
        );
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          <div className="welcome-card luct-card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h1 className="card-title welcome-title">
                    Welcome back, {user.name}!
                  </h1>
                  <p className="welcome-subtitle text-muted">
                    {user.faculty && `Faculty of ${user.faculty} • `}
                    Role: <span className={`role-badge ${user.role}`}>{user.role.toUpperCase()}</span>
                  </p>
                </div>
                <div className="col-md-4 text-end">
                  <div className="dashboard-actions">
                    <div className="dashboard-date mb-2">
                      <i className="bi bi-calendar3 me-2"></i>
                      {new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </div>
                    <small className="text-muted">
                      <i className="bi bi-info-circle me-1"></i>
                      Use the menu above to navigate
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="row mt-4">
        <div className="col-12">
          {renderDashboard()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;