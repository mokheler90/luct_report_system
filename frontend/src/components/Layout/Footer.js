import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Footer = () => {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer mt-auto py-3 bg-dark text-light">
      <div className="container-fluid">
        <div className="row align-items-center">
          <div className="col-md-6">
            <div className="footer-content">
              <h6 className="mb-1">LUCT Reporting System</h6>
              <p className="mb-0 small text-muted">
                Faculty of Information Communication Technology • Limkokwing University of Creative Technology
              </p>
            </div>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="footer-info">
              <small className="text-muted">
                {user && (
                  <span className="me-3">
                    Logged in as: <span className="text-info">{user.name}</span>
                  </span>
                )}
                <span>© {currentYear} LUCT. All rights reserved.</span>
              </small>
            </div>
          </div>
        </div>
        
        {/* Additional Footer Links */}
        <div className="row mt-2 pt-2 border-top border-secondary">
          <div className="col-12">
            <div className="footer-links d-flex justify-content-center gap-4">
              <small>
                <a href="/about" className="text-muted text-decoration-none">About</a>
              </small>
              <small>
                <a href="/contact" className="text-muted text-decoration-none">Contact</a>
              </small>
              <small>
                <a href="/privacy" className="text-muted text-decoration-none">Privacy</a>
              </small>
              <small>
                <a href="/help" className="text-muted text-decoration-none">Help</a>
              </small>
              <small className="text-muted">
                v1.0.0
              </small>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;