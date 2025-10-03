import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  // If user is already authenticated, redirect to dashboard
  if (isAuthenticated) {
    window.location.href = '/dashboard';
    return null;
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section bg-primary text-white">
        <div className="container-fluid">
          <div className="row min-vh-100 align-items-center">
            <div className="col-lg-8 mx-auto text-center">
              <div className="hero-content">
                <h1 className="hero-title display-3 fw-bold mb-4">
                  🎓 LUCT Reporting System
                </h1>
                <p className="hero-subtitle lead mb-5">
                  Streamlining Faculty Reporting and Academic Monitoring for Limkokwing University
                </p>
                <div className="hero-buttons">
                  <Link to="/login" className="btn btn-light btn-lg me-3 px-4 py-2">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-outline-light btn-lg px-4 py-2">
                    <i className="bi bi-person-plus me-2"></i>
                    Register
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section py-5">
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2 className="section-title mb-3">System Features</h2>
              <p className="section-subtitle text-muted">
                Comprehensive academic reporting and monitoring solution
              </p>
            </div>
          </div>

          <div className="row g-4">
            {/* Feature 1 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card text-center p-4">
                <div className="feature-icon mb-3">
                  <i className="bi bi-clipboard-data display-4 text-primary"></i>
                </div>
                <h5 className="feature-title">Lecturer Reporting</h5>
                <p className="feature-description text-muted">
                  Submit detailed class reports including attendance, topics covered, learning outcomes, and recommendations.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card text-center p-4">
                <div className="feature-icon mb-3">
                  <i className="bi bi-graph-up display-4 text-success"></i>
                </div>
                <h5 className="feature-title">Real-time Monitoring</h5>
                <p className="feature-description text-muted">
                  Monitor class performance, attendance trends, and academic progress across all courses and faculties.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card text-center p-4">
                <div className="feature-icon mb-3">
                  <i className="bi bi-star display-4 text-warning"></i>
                </div>
                <h5 className="feature-title">Student Feedback</h5>
                <p className="feature-description text-muted">
                  Rate and provide feedback on class sessions to help improve teaching quality and student experience.
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="col-md-6 col-lg-3">
              <div className="feature-card text-center p-4">
                <div className="feature-icon mb-3">
                  <i className="bi bi-download display-4 text-info"></i>
                </div>
                <h5 className="feature-title">Excel Export</h5>
                <p className="feature-description text-muted">
                  Export comprehensive reports to Excel for further analysis and institutional reporting requirements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="roles-section py-5 bg-light">
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2 className="section-title mb-3">User Roles & Capabilities</h2>
              <p className="section-subtitle text-muted">
                Tailored experience for different academic roles
              </p>
            </div>
          </div>

          <div className="row g-4">
            {/* Student Role */}
            <div className="col-md-6 col-lg-3">
              <div className="role-card card h-100 border-0 shadow-sm">
                <div className="card-header bg-success text-white text-center py-4">
                  <i className="bi bi-person display-4 mb-2"></i>
                  <h5 className="mb-0">Student</h5>
                </div>
                <div className="card-body">
                  <ul className="role-features list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      View class reports
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Rate teaching sessions
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Monitor attendance trends
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Provide feedback
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Lecturer Role */}
            <div className="col-md-6 col-lg-3">
              <div className="role-card card h-100 border-0 shadow-sm">
                <div className="card-header bg-primary text-white text-center py-4">
                  <i className="bi bi-person-badge display-4 mb-2"></i>
                  <h5 className="mb-0">Lecturer</h5>
                </div>
                <div className="card-body">
                  <ul className="role-features list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Submit class reports
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Track attendance
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      View student ratings
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Monitor own performance
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* PRL Role */}
            <div className="col-md-6 col-lg-3">
              <div className="role-card card h-100 border-0 shadow-sm">
                <div className="card-header bg-info text-white text-center py-4">
                  <i className="bi bi-person-gear display-4 mb-2"></i>
                  <h5 className="mb-0">Principal Lecturer</h5>
                </div>
                <div className="card-body">
                  <ul className="role-features list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Faculty-wide monitoring
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Attendance analytics
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Performance trends
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Excel report export
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* PL Role */}
            <div className="col-md-6 col-lg-3">
              <div className="role-card card h-100 border-0 shadow-sm">
                <div className="card-header bg-warning text-dark text-center py-4">
                  <i className="bi bi-person-fill-gear display-4 mb-2"></i>
                  <h5 className="mb-0">Program Leader</h5>
                </div>
                <div className="card-body">
                  <ul className="role-features list-unstyled">
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Course management
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Lecturer assignment
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Program monitoring
                    </li>
                    <li className="mb-2">
                      <i className="bi bi-check-circle text-success me-2"></i>
                      Comprehensive analytics
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reporting Details Section */}
      <section className="reporting-section py-5">
        <div className="container">
          <div className="row mb-5">
            <div className="col-12 text-center">
              <h2 className="section-title mb-3">Comprehensive Reporting</h2>
              <p className="section-subtitle text-muted">
                Detailed class reporting with all essential academic information
              </p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="reporting-info">
                <h4 className="mb-4">Report Fields Included:</h4>
                <div className="row">
                  <div className="col-md-6">
                    <ul className="reporting-features list-unstyled">
                      <li className="mb-3">
                        <i className="bi bi-building text-primary me-2"></i>
                        <strong>Faculty Name</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-people text-primary me-2"></i>
                        <strong>Class Information</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-calendar text-primary me-2"></i>
                        <strong>Week of Reporting</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-clock text-primary me-2"></i>
                        <strong>Lecture Date & Time</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-book text-primary me-2"></i>
                        <strong>Course Details</strong>
                      </li>
                    </ul>
                  </div>
                  <div className="col-md-6">
                    <ul className="reporting-features list-unstyled">
                      <li className="mb-3">
                        <i className="bi bi-person-check text-primary me-2"></i>
                        <strong>Attendance Records</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-geo-alt text-primary me-2"></i>
                        <strong>Venue Information</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-journal-text text-primary me-2"></i>
                        <strong>Topics Covered</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-bullseye text-primary me-2"></i>
                        <strong>Learning Outcomes</strong>
                      </li>
                      <li className="mb-3">
                        <i className="bi bi-lightbulb text-primary me-2"></i>
                        <strong>Recommendations</strong>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="benefits-card card border-0 shadow-sm h-100">
                <div className="card-header bg-dark text-white">
                  <h5 className="mb-0">
                    <i className="bi bi-award me-2"></i>
                    System Benefits
                  </h5>
                </div>
                <div className="card-body">
                  <div className="benefits-list">
                    <div className="benefit-item d-flex mb-3">
                      <i className="bi bi-check-circle-fill text-success me-3 mt-1"></i>
                      <div>
                        <h6 className="mb-1">Streamlined Reporting</h6>
                        <p className="text-muted mb-0">Automated and standardized reporting process</p>
                      </div>
                    </div>
                    <div className="benefit-item d-flex mb-3">
                      <i className="bi bi-check-circle-fill text-success me-3 mt-1"></i>
                      <div>
                        <h6 className="mb-1">Data-Driven Insights</h6>
                        <p className="text-muted mb-0">Comprehensive analytics for informed decision making</p>
                      </div>
                    </div>
                    <div className="benefit-item d-flex mb-3">
                      <i className="bi bi-check-circle-fill text-success me-3 mt-1"></i>
                      <div>
                        <h6 className="mb-1">Quality Assurance</h6>
                        <p className="text-muted mb-0">Continuous monitoring and feedback for quality improvement</p>
                      </div>
                    </div>
                    <div className="benefit-item d-flex">
                      <i className="bi bi-check-circle-fill text-success me-3 mt-1"></i>
                      <div>
                        <h6 className="mb-1">Time Efficiency</h6>
                        <p className="text-muted mb-0">Reduced administrative workload through automation</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

     
      {/* Footer CTA */}
      <section className="cta-section py-4 bg-dark text-white">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h5 className="mb-1">Start Using LUCT Reporting System Today</h5>
              <p className="mb-0 text-muted">Join the digital transformation of academic reporting and monitoring</p>
            </div>
            <div className="col-md-4 text-md-end">
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary me-2">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline-light">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;