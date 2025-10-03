import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ErrorAlert from '../Common/ErrorAlert';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const { login, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    if (error) clearError();
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    }
    
    setIsLoading(false);
  };

  const fillDemoCredentials = (role) => {
    const credentials = {
      lecturer: { email: 'lecturer@luct.ac.ls', password: 'password' },
      student: { email: 'student@luct.ac.ls', password: 'password' },
      prl: { email: 'prl@luct.ac.ls', password: 'password' },
      pl: { email: 'pl@luct.ac.ls', password: 'password' }
    };

    setFormData(credentials[role]);
    if (error) clearError();
  };

  const goToHome = () => {
    navigate('/');
  };

  return (
    <div className="container-fluid vh-100 bg-light">
      <div className="row h-100 justify-content-center align-items-center">
        <div className="col-md-6 col-lg-4">
          <div className="card luct-card">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Sign In</h5>
              <button 
                className="btn btn-sm btn-outline-light"
                onClick={goToHome}
                title="Go to Home Page"
              >
                <i className="bi bi-house me-1"></i>
                Home
              </button>
            </div>
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <h2 className="card-title fw-bold text-primary">LUCT Reporting System</h2>
                <p className="text-muted">Sign in to your account</p>
              </div>

              <ErrorAlert message={error} onDismiss={clearError} />

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <span className="text-muted">Don't have an account? </span>
                <Link to="/register" className="text-decoration-none">Register here</Link>
              </div>

              {/* Demo Accounts Section */}
              <div className="mt-5">
                <hr />
                <h6 className="text-center text-muted mb-3">Demo Accounts</h6>
                <div className="row g-2">
                  <div className="col-6">
                    <button 
                      type="button"
                      className="btn btn-outline-primary btn-sm w-100"
                      onClick={() => fillDemoCredentials('lecturer')}
                      disabled={isLoading}
                    >
                      Lecturer
                    </button>
                  </div>
                  <div className="col-6">
                    <button 
                      type="button"
                      className="btn btn-outline-success btn-sm w-100"
                      onClick={() => fillDemoCredentials('student')}
                      disabled={isLoading}
                    >
                      Student
                    </button>
                  </div>
                  <div className="col-6">
                    <button 
                      type="button"
                      className="btn btn-outline-info btn-sm w-100"
                      onClick={() => fillDemoCredentials('prl')}
                      disabled={isLoading}
                    >
                      PRL
                    </button>
                  </div>
                  <div className="col-6">
                    <button 
                      type="button"
                      className="btn btn-outline-warning btn-sm w-100"
                      onClick={() => fillDemoCredentials('pl')}
                      disabled={isLoading}
                    >
                      PL
                    </button>
                  </div>
                </div>
                <small className="text-muted d-block mt-2 text-center">
                  Password for all demo accounts: <code>password</code>
                </small>
              </div>

              {/* Home Link */}
              <div className="text-center mt-4">
                <button 
                  className="btn btn-link text-decoration-none p-0"
                  onClick={goToHome}
                >
                  <i className="bi bi-arrow-left me-1"></i>
                  Back to Home Page
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;