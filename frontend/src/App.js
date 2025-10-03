import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layout Components
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import ProtectedRoute from './components/Layout/ProtectedRoute';

// Page Components
import Home from './pages/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './pages/Dashboard';
import ReportForm from './pages/ReportForm';
import ReportsList from './pages/ReportList';
import CourseManagement from './pages/CourseManagement';
import Monitoring from './pages/Monitoring';

// Import styles
import './styles/Footer.css';
import './styles/home.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App d-flex flex-column min-vh-100">
          {/* Hide navbar on home page for cleaner look */}
          <Routes>
            <Route path="/" element={null} />
            <Route path="/login" element={null} />
            <Route path="/register" element={null} />
            <Route path="*" element={<Navbar />} />
          </Routes>
          
          <main className="flex-grow-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />

              <Route path="/reports/new" element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <ReportForm />
                </ProtectedRoute>
              } />

              <Route path="/reports" element={
                <ProtectedRoute>
                  <ReportsList />
                </ProtectedRoute>
              } />

              <Route path="/courses" element={
                <ProtectedRoute allowedRoles={['pl']}>
                  <CourseManagement />
                </ProtectedRoute>
              } />

              <Route path="/monitoring" element={
                <ProtectedRoute allowedRoles={['prl', 'pl']}>
                  <Monitoring />
                </ProtectedRoute>
              } />

              {/* 404 Route */}
              <Route path="*" element={
                <div className="container mt-5">
                  <div className="alert alert-warning text-center">
                    <h4>Page Not Found</h4>
                    <p>The page you're looking for doesn't exist.</p>
                    <Navigate to="/" replace />
                  </div>
                </div>
              } />
            </Routes>
          </main>

          {/* Hide footer on auth pages for cleaner look */}
          <Routes>
            <Route path="/login" element={null} />
            <Route path="/register" element={null} />
            <Route path="*" element={<Footer />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;