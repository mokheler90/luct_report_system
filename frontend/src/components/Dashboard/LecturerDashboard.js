import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportsAPI, monitoringAPI } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';

const LecturerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [reportsRes, monitoringRes] = await Promise.all([
        reportsAPI.getMyReports(),
        monitoringAPI.getMonitoringData()
      ]);

      if (reportsRes.data.success) {
        setRecentReports(reportsRes.data.data.reports.slice(0, 5));
      }

      if (monitoringRes.data.success) {
        setDashboardData(monitoringRes.data.data);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  const stats = dashboardData?.statistics || {
    totalReports: 0,
    avgAttendance: 0,
    avgRating: 0,
    totalStudents: 0
  };

  return (
    <div className="row mt-4">
      <ErrorAlert message={error} />

      {/* Statistics Cards */}
      <div className="col-xl-3 col-md-6 mb-4">
        <div className="card stat-card h-100">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col mr-2">
                <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                  Total Reports
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.totalReports}
                </div>
                <div className="mt-2 mb-0 text-muted text-xs">
                  <span className="text-success me-2">
                    <i className="bi bi-arrow-up"></i>
                  </span>
                  <span>All time submissions</span>
                </div>
              </div>
              <div className="col-auto">
                <i className="bi bi-file-text fa-2x text-gray-300"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-xl-3 col-md-6 mb-4">
        <div className="card stat-card success h-100">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col mr-2">
                <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                  Avg Attendance
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.avgAttendance}
                </div>
                <div className="mt-2 mb-0 text-muted text-xs">
                  <span className="text-success me-2">
                    <i className="bi bi-people-fill"></i>
                  </span>
                  <span>Students per class</span>
                </div>
              </div>
              <div className="col-auto">
                <i className="bi bi-people fa-2x text-gray-300"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-xl-3 col-md-6 mb-4">
        <div className="card stat-card warning h-100">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col mr-2">
                <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                  Avg Rating
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.avgRating}/5
                </div>
                <div className="mt-2 mb-0 text-muted text-xs">
                  <span className="text-warning me-2">
                    <i className="bi bi-star-fill"></i>
                  </span>
                  <span>Based on feedback</span>
                </div>
              </div>
              <div className="col-auto">
                <i className="bi bi-star fa-2x text-gray-300"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-xl-3 col-md-6 mb-4">
        <div className="card stat-card info h-100">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col mr-2">
                <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                  Quick Actions
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  <Link to="/reports/new" className="btn btn-sm btn-primary">
                    <i className="bi bi-plus-circle me-1"></i>
                    New Report
                  </Link>
                  <Link to="/reports" className="btn btn-sm btn-outline-secondary">
                    View All
                  </Link>
                </div>
              </div>
              <div className="col-auto">
                <i className="bi bi-lightning-charge fa-2x text-gray-300"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-clock-history me-2"></i>
              Recent Reports
            </h6>
            <Link to="/reports" className="btn btn-sm btn-outline-primary">
              View All Reports
            </Link>
          </div>
          <div className="card-body">
            {recentReports.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-inbox display-4 text-muted"></i>
                <p className="text-muted mt-3">No reports submitted yet.</p>
                <Link to="/reports/new" className="btn btn-primary mt-2">
                  Create Your First Report
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Week</th>
                      <th>Attendance</th>
                      <th>Topic</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentReports.map(report => (
                      <tr key={report.id}>
                        <td>
                          <div>
                            <strong>{report.course_code}</strong>
                            <br />
                            <small className="text-muted">{report.course_name}</small>
                          </div>
                        </td>
                        <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                        <td>
                          <span className="badge bg-secondary">Week {report.week_of_reporting}</span>
                        </td>
                        <td>
                          <div>
                            {report.actual_students_present}/{report.total_registered_students}
                            <br />
                            <small className="text-muted">
                              ({((report.actual_students_present / report.total_registered_students) * 100).toFixed(1)}%)
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className="topic-preview" title={report.topic_taught}>
                            {report.topic_taught.length > 60 
                              ? report.topic_taught.substring(0, 60) + '...' 
                              : report.topic_taught
                            }
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-success">
                            <i className="bi bi-check-circle me-1"></i>
                            Submitted
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course Performance */}
      {dashboardData?.courseStatistics && dashboardData.courseStatistics.length > 0 && (
        <div className="col-12 mt-4">
          <div className="card luct-card">
            <div className="card-header">
              <h6 className="m-0 font-weight-bold text-primary">
                <i className="bi bi-graph-up me-2"></i>
                Course Performance Overview
              </h6>
            </div>
            <div className="card-body">
              <div className="row">
                {dashboardData.courseStatistics.slice(0, 4).map(course => (
                  <div key={course.course_code} className="col-md-6 col-lg-3 mb-3">
                    <div className="course-performance-card">
                      <h6 className="course-code">{course.course_code}</h6>
                      <p className="course-name text-muted small">{course.course_name}</p>
                      <div className="performance-stats">
                        <div className="stat">
                          <span className="label">Reports:</span>
                          <span className="value">{course.total_reports}</span>
                        </div>
                        <div className="stat">
                          <span className="label">Attendance:</span>
                          <span className="value">{course.attendance_rate}%</span>
                        </div>
                        <div className="stat">
                          <span className="label">Rating:</span>
                          <span className="value">{course.avg_rating}/5</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerDashboard;