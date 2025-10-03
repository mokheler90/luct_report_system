import React, { useState, useEffect } from 'react';
import { reportsAPI, ratingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert from '../components/Common/ErrorAlert';

const ReportsList = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [ratingModal, setRatingModal] = useState({ show: false, report: null });

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, searchTerm, selectedCourse, selectedWeek]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');

      const endpoint = user.role === 'lecturer' ? '/my-reports' : '/all';
      const response = await reportsAPI.getEndpoint(endpoint);
      
      if (response.data.success) {
        setReports(response.data.data.reports);
      }

    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = reports;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.lecturer_name && report.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.course_code.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Course filter
    if (selectedCourse) {
      filtered = filtered.filter(report => report.course_id.toString() === selectedCourse);
    }

    // Week filter
    if (selectedWeek) {
      filtered = filtered.filter(report => report.week_of_reporting.toString() === selectedWeek);
    }

    setFilteredReports(filtered);
  };

  const handleRateReport = (report) => {
    setRatingModal({ show: true, report });
  };

  const handleSubmitRating = async (rating, comment) => {
    try {
      await ratingsAPI.addRating({
        report_id: ratingModal.report.id,
        rating,
        comment
      });

      setRatingModal({ show: false, report: null });
      fetchReports(); // Refresh to show updated ratings
      
      // Show success message
      alert('Rating submitted successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit rating.');
    }
  };

  // Get unique courses for filter
  const uniqueCourses = [...new Map(reports.map(report => 
    [report.course_id, { id: report.course_id, name: report.course_name, code: report.course_code }]
  ).values())];

  // Get unique weeks for filter
  const uniqueWeeks = [...new Set(reports.map(report => report.week_of_reporting))].sort((a, b) => a - b);

  if (loading) {
    return <LoadingSpinner text="Loading reports..." />;
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-file-text me-2 text-primary"></i>
                Class Reports
              </h2>
              <p className="text-muted mb-0">
                {user.role === 'lecturer' ? 'Your submitted reports' : 'All class reports'}
              </p>
            </div>
            {user.role === 'lecturer' && (
              <button 
                className="btn btn-primary"
                onClick={() => window.location.href = '/reports/new'}
              >
                <i className="bi bi-plus-circle me-2"></i>
                New Report
              </button>
            )}
          </div>

          <ErrorAlert message={error} onDismiss={() => setError('')} />

          {/* Filters */}
          <div className="card luct-card mb-4">
            <div className="card-body">
              <div className="row g-3 align-items-end">
                <div className="col-md-4">
                  <label className="form-label">Search Reports</label>
                  <div className="search-box">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search by course, lecturer, or topic..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <i className="bi bi-search search-icon"></i>
                  </div>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Filter by Course</label>
                  <select
                    className="form-select"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                  >
                    <option value="">All Courses</option>
                    {uniqueCourses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label">Filter by Week</label>
                  <select
                    className="form-select"
                    value={selectedWeek}
                    onChange={(e) => setSelectedWeek(e.target.value)}
                  >
                    <option value="">All Weeks</option>
                    {uniqueWeeks.map(week => (
                      <option key={week} value={week}>
                        Week {week}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-2">
                  <button
                    className="btn btn-outline-secondary w-100"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCourse('');
                      setSelectedWeek('');
                    }}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">
                  Showing {filteredReports.length} of {reports.length} reports
                </span>
                {filteredReports.length > 0 && (
                  <div className="legend">
                    <small className="text-muted">
                      <span className="badge bg-success me-2">High Rating (4-5)</span>
                      <span className="badge bg-warning me-2">Medium Rating (3-4)</span>
                      <span className="badge bg-danger me-2">Low Rating (1-3)</span>
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Reports Table */}
          <div className="card luct-card">
            <div className="card-body p-0">
              {filteredReports.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-inbox display-4 text-muted mb-3"></i>
                  <h5 className="text-muted">
                    {reports.length === 0 ? 'No reports available yet.' : 'No reports match your filters.'}
                  </h5>
                  {reports.length === 0 && user.role === 'lecturer' && (
                    <button 
                      className="btn btn-primary mt-3"
                      onClick={() => window.location.href = '/reports/new'}
                    >
                      Create Your First Report
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Course Details</th>
                        {user.role !== 'lecturer' && <th>Lecturer</th>}
                        <th>Date & Time</th>
                        <th>Week</th>
                        <th>Attendance</th>
                        <th>Topic Covered</th>
                        <th>Rating</th>
                        {user.role === 'student' && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.map(report => (
                        <ReportRow 
                          key={report.id} 
                          report={report} 
                          userRole={user.role}
                          onRate={handleRateReport}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {ratingModal.show && (
        <RatingModal 
          report={ratingModal.report}
          onSubmit={handleSubmitRating}
          onClose={() => setRatingModal({ show: false, report: null })}
        />
      )}
    </div>
  );
};

const ReportRow = ({ report, userRole, onRate }) => {
  const attendanceRate = (report.actual_students_present / report.total_registered_students) * 100;
  
  const getAttendanceBadgeClass = (rate) => {
    if (rate >= 80) return 'bg-success';
    if (rate >= 60) return 'bg-warning';
    return 'bg-danger';
  };

  const getRatingBadgeClass = (rating) => {
    if (!rating) return 'bg-secondary';
    if (rating >= 4) return 'bg-success';
    if (rating >= 3) return 'bg-warning';
    return 'bg-danger';
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <tr className="report-row">
      <td>
        <div>
          <strong className="d-block">{report.course_code}</strong>
          <small className="text-muted d-block">{report.course_name}</small>
          <small className="text-muted">
            <i className="bi bi-geo-alt me-1"></i>
            {report.venue}
          </small>
        </div>
      </td>

      {userRole !== 'lecturer' && (
        <td>
          <div>
            <span className="fw-semibold">{report.lecturer_name}</span>
            <br />
            <small className="text-muted">{report.faculty_name}</small>
          </div>
        </td>
      )}

      <td>
        <div>
          <div className="fw-semibold">
            {new Date(report.date_of_lecture).toLocaleDateString()}
          </div>
          <small className="text-muted">
            {formatTime(report.scheduled_time)}
          </small>
        </div>
      </td>

      <td>
        <span className="badge bg-secondary">Week {report.week_of_reporting}</span>
      </td>

      <td>
        <div>
          <div className="d-flex align-items-center mb-1">
            <span className="fw-semibold me-2">
              {report.actual_students_present}/{report.total_registered_students}
            </span>
            <span className={`badge ${getAttendanceBadgeClass(attendanceRate)}`}>
              {attendanceRate.toFixed(0)}%
            </span>
          </div>
          <div className="attendance-bar">
            <div 
              className={`attendance-fill ${getAttendanceBadgeClass(attendanceRate)}`}
              style={{ width: `${attendanceRate}%` }}
            ></div>
          </div>
        </div>
      </td>

      <td>
        <div className="topic-preview" title={report.topic_taught}>
          {report.topic_taught.length > 60 
            ? report.topic_taught.substring(0, 60) + '...' 
            : report.topic_taught
          }
        </div>
        {report.recommendations && (
          <small className="text-muted d-block mt-1">
            <i className="bi bi-lightbulb me-1"></i>
            Has recommendations
          </small>
        )}
      </td>

      <td>
        <div className="text-center">
          <span className={`badge ${getRatingBadgeClass(report.avg_rating)}`}>
            {report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A'} / 5
          </span>
          <br />
          <small className="text-muted">({report.rating_count || 0} ratings)</small>
        </div>
      </td>

      {userRole === 'student' && (
        <td>
          <button 
            className="btn btn-sm btn-outline-primary"
            onClick={() => onRate(report)}
            title="Rate this report"
          >
            <i className="bi bi-star me-1"></i>
            Rate
          </button>
        </td>
      )}
    </tr>
  );
};

// Rating Modal Component (same as in StudentDashboard)
const RatingModal = ({ report, onSubmit, onClose }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please select a rating between 1 and 5 stars.');
      return;
    }

    setSubmitting(true);
    await onSubmit(rating, comment);
    setSubmitting(false);
  };

  return (
    <div className="modal-backdrop show">
      <div className="modal show d-block">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content luct-card">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="bi bi-star-fill text-warning me-2"></i>
                Rate Class Report
              </h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <div className="report-info mb-4 p-3 bg-light rounded">
                <h6>{report.course_code} - {report.course_name}</h6>
                <p className="mb-1">
                  <strong>Lecturer:</strong> {report.lecturer_name}
                </p>
                <p className="mb-1">
                  <strong>Topic:</strong> {report.topic_taught}
                </p>
                <p className="mb-0">
                  <strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}
                </p>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Your Rating</label>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${rating >= star ? 'active' : ''}`}
                      onClick={() => setRating(star)}
                      disabled={submitting}
                    >
                      <i className="bi bi-star-fill"></i>
                    </button>
                  ))}
                </div>
                <div className="rating-labels mt-2">
                  <small className="text-muted">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                    {rating === 0 && 'Select your rating'}
                  </small>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Comments (Optional)
                </label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your feedback about this class..."
                  disabled={submitting}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={submitting || rating === 0}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Submitting...
                  </>
                ) : (
                  'Submit Rating'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsList;