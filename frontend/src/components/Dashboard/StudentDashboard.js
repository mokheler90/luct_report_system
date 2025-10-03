import React, { useState, useEffect } from 'react';
import { reportsAPI, ratingsAPI } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';

const StudentDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingModal, setRatingModal] = useState({ show: false, report: null });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await reportsAPI.getAllReports();
      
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

  const filteredReports = reports.filter(report =>
    report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.lecturer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  if (loading) {
    return <LoadingSpinner text="Loading class reports..." />;
  }

  return (
    <div className="row mt-4">
      <ErrorAlert message={error} />

      {/* Search Section */}
      <div className="col-12 mb-4">
        <div className="card luct-card">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h5 className="card-title mb-3 mb-md-0">
                  <i className="bi bi-search me-2"></i>
                  Class Reports Monitoring
                </h5>
              </div>
              <div className="col-md-4">
                <div className="search-box">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search reports..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <i className="bi bi-search search-icon"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Count */}
      <div className="col-12 mb-3">
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted">
            Showing {filteredReports.length} of {reports.length} reports
          </span>
          <div className="legend">
            <small className="text-muted">
              <i className="bi bi-info-circle me-1"></i>
              Click on any report to rate it
            </small>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-body p-0">
            {filteredReports.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-inbox display-4 text-muted"></i>
                <p className="text-muted mt-3">
                  {searchTerm ? 'No reports match your search.' : 'No reports available yet.'}
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Course & Lecturer</th>
                      <th>Date & Time</th>
                      <th>Week</th>
                      <th>Attendance</th>
                      <th>Topic Covered</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map(report => (
                      <ReportRow 
                        key={report.id} 
                        report={report} 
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

const ReportRow = ({ report, onRate }) => {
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

  return (
    <tr className="report-row">
      <td>
        <div>
          <strong className="d-block">{report.course_code}</strong>
          <small className="text-muted d-block">{report.course_name}</small>
          <small className="text-primary">
            <i className="bi bi-person me-1"></i>
            {report.lecturer_name}
          </small>
        </div>
      </td>
      <td>
        <div>
          <div>{new Date(report.date_of_lecture).toLocaleDateString()}</div>
          <small className="text-muted">{report.scheduled_time}</small>
        </div>
      </td>
      <td>
        <span className="badge bg-secondary">Week {report.week_of_reporting}</span>
      </td>
      <td>
        <div>
          <span className="badge bg-light text-dark">
            {report.actual_students_present}/{report.total_registered_students}
          </span>
          <div className="attendance-bar mt-1">
            <div 
              className={`attendance-fill ${getAttendanceBadgeClass(attendanceRate)}`}
              style={{ width: `${attendanceRate}%` }}
            ></div>
          </div>
          <small className="text-muted">{attendanceRate.toFixed(1)}%</small>
        </div>
      </td>
      <td>
        <div className="topic-preview" title={report.topic_taught}>
          {report.topic_taught.length > 80 
            ? report.topic_taught.substring(0, 80) + '...' 
            : report.topic_taught
          }
        </div>
      </td>
      <td>
        <span className={`badge ${getRatingBadgeClass(report.avg_rating)}`}>
          {report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A'} / 5
        </span>
        <br />
        <small className="text-muted">({report.rating_count || 0} ratings)</small>
      </td>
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
    </tr>
  );
};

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

export default StudentDashboard;