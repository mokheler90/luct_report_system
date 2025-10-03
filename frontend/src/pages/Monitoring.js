import React, { useState, useEffect } from 'react';
import { monitoringAPI, reportsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorAlert from '../components/Common/ErrorAlert';

const Monitoring = () => {
  const { user } = useAuth();
  const [monitoringData, setMonitoringData] = useState(null);
  const [attendanceTrends, setAttendanceTrends] = useState([]);
  const [ratingTrends, setRatingTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('overview');

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);
      setError('');

      const [monitoringRes, attendanceRes, ratingRes] = await Promise.all([
        monitoringAPI.getMonitoringData(),
        monitoringAPI.getAttendanceTrends(),
        monitoringAPI.getRatingTrends()
      ]);

      if (monitoringRes.data.success) {
        setMonitoringData(monitoringRes.data.data);
      }

      if (attendanceRes.data.success) {
        setAttendanceTrends(attendanceRes.data.data.trends);
      }

      if (ratingRes.data.success) {
        setRatingTrends(ratingRes.data.data.trends);
      }

    } catch (error) {
      console.error('Error fetching monitoring data:', error);
      setError('Failed to load monitoring data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await reportsAPI.exportToExcel();
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `luct_monitoring_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      alert('Error exporting to Excel: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading monitoring data..." />;
  }

  const stats = monitoringData?.statistics || {};

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">
                <i className="bi bi-graph-up me-2 text-primary"></i>
                Monitoring Dashboard
              </h2>
              <p className="text-muted mb-0">
                {user.role === 'prl' ? 'Faculty Performance Overview' : 'Program Performance Overview'}
              </p>
            </div>
            <div className="badge bg-info fs-6">
              {user.role === 'prl' ? 'Principal Lecturer' : 'Program Leader'}
            </div>
          </div>

          <ErrorAlert message={error} onDismiss={() => setError('')} />

          {/* Action Bar */}
          <div className="card luct-card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="btn-group" role="group">
                    <button
                      type="button"
                      className={`btn ${activeView === 'overview' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setActiveView('overview')}
                    >
                      <i className="bi bi-speedometer2 me-2"></i>
                      Overview
                    </button>
                    <button
                      type="button"
                      className={`btn ${activeView === 'trends' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setActiveView('trends')}
                    >
                      <i className="bi bi-graph-up me-2"></i>
                      Trends
                    </button>
                    <button
                      type="button"
                      className={`btn ${activeView === 'reports' ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setActiveView('reports')}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      Detailed Reports
                    </button>
                  </div>
                </div>
                <div className="col-md-4 text-end">
                  <button 
                    className="btn btn-success me-2"
                    onClick={exportToExcel}
                  >
                    <i className="bi bi-download me-1"></i>
                    Export Excel
                  </button>
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={fetchMonitoringData}
                  >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Refresh
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content based on active view */}
          {activeView === 'overview' && (
            <OverviewView 
              stats={stats}
              monitoringData={monitoringData}
              attendanceTrends={attendanceTrends}
            />
          )}

          {activeView === 'trends' && (
            <TrendsView 
              attendanceTrends={attendanceTrends}
              ratingTrends={ratingTrends}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView 
              monitoringData={monitoringData}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const OverviewView = ({ stats, monitoringData, attendanceTrends }) => {
  return (
    <div className="row">
      {/* Key Statistics */}
      <div className="col-12 mb-4">
        <div className="row">
          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card h-100">
              <div className="card-body text-center">
                <div className="stat-icon mb-3">
                  <i className="bi bi-file-text display-4 text-primary"></i>
                </div>
                <h3 className="stat-value">{stats.totalReports || 0}</h3>
                <p className="stat-label">Total Reports</p>
                <small className="text-muted">All submitted class reports</small>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card success h-100">
              <div className="card-body text-center">
                <div className="stat-icon mb-3">
                  <i className="bi bi-people display-4 text-success"></i>
                </div>
                <h3 className="stat-value">{stats.totalStudents || 0}</h3>
                <p className="stat-label">Total Students</p>
                <small className="text-muted">Overall attendance</small>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card warning h-100">
              <div className="card-body text-center">
                <div className="stat-icon mb-3">
                  <i className="bi bi-graph-up display-4 text-warning"></i>
                </div>
                <h3 className="stat-value">{stats.attendanceRate || '0%'}</h3>
                <p className="stat-label">Avg Attendance</p>
                <small className="text-muted">Overall rate</small>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card info h-100">
              <div className="card-body text-center">
                <div className="stat-icon mb-3">
                  <i className="bi bi-star display-4 text-info"></i>
                </div>
                <h3 className="stat-value">{stats.avgRating || 0}/5</h3>
                <p className="stat-label">Avg Rating</p>
                <small className="text-muted">Student feedback</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Performance */}
      <div className="col-md-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-trophy me-2"></i>
              Top Performing Courses
            </h5>
          </div>
          <div className="card-body">
            {monitoringData?.courseStatistics?.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-graph-up display-4"></i>
                <p>No course data available</p>
              </div>
            ) : (
              <div className="performance-list">
                {monitoringData?.courseStatistics
                  ?.sort((a, b) => b.avg_rating - a.avg_rating)
                  .slice(0, 5)
                  .map((course, index) => (
                    <div key={course.course_code} className="performance-item d-flex align-items-center mb-3">
                      <div className="rank me-3">
                        <span className={`badge ${index === 0 ? 'bg-warning' : index === 1 ? 'bg-secondary' : index === 2 ? 'bg-danger' : 'bg-light text-dark'}`}>
                          #{index + 1}
                        </span>
                      </div>
                      <div className="course-info flex-grow-1">
                        <strong>{course.course_code}</strong>
                        <small className="text-muted d-block">{course.course_name}</small>
                      </div>
                      <div className="course-stats text-end">
                        <div className="rating">
                          <span className="badge bg-success">{course.avg_rating}/5</span>
                        </div>
                        <small className="text-muted">{course.attendance_rate} attendance</small>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="col-md-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-clock me-2"></i>
              Recent Activity
            </h5>
          </div>
          <div className="card-body">
            {monitoringData?.reports?.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-inbox display-4"></i>
                <p>No recent activity</p>
              </div>
            ) : (
              <div className="activity-list">
                {monitoringData?.reports?.slice(0, 6).map(report => (
                  <div key={report.id} className="activity-item mb-3 pb-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <strong>{report.course_code}</strong>
                        <small className="text-muted d-block">{report.lecturer_name}</small>
                        <small className="text-muted">
                          {new Date(report.date_of_lecture).toLocaleDateString()} • Week {report.week_of_reporting}
                        </small>
                      </div>
                      <div className="text-end">
                        <span className={`badge ${
                          report.avg_rating >= 4 ? 'bg-success' : 
                          report.avg_rating >= 3 ? 'bg-warning' : 'bg-danger'
                        }`}>
                          {report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A'}
                        </span>
                        <div className="attendance small text-muted">
                          {report.actual_students_present}/{report.total_registered_students}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="col-12">
        <div className="row">
          <div className="col-md-4 mb-4">
            <div className="card luct-card">
              <div className="card-body text-center">
                <i className="bi bi-journal-check display-6 text-primary mb-3"></i>
                <h4>{stats.totalCourses || 0}</h4>
                <p className="text-muted mb-0">Active Courses</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card luct-card">
              <div className="card-body text-center">
                <i className="bi bi-check-circle display-6 text-success mb-3"></i>
                <h4>{stats.avgAttendance || 0}</h4>
                <p className="text-muted mb-0">Avg Students/Class</p>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card luct-card">
              <div className="card-body text-center">
                <i className="bi bi-chat-heart display-6 text-info mb-3"></i>
                <h4>{stats.totalRatings || 0}</h4>
                <p className="text-muted mb-0">Total Ratings</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TrendsView = ({ attendanceTrends, ratingTrends }) => {
  return (
    <div className="row">
      {/* Attendance Trends */}
      <div className="col-lg-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-graph-up-arrow me-2 text-success"></i>
              Attendance Trends by Week
            </h5>
          </div>
          <div className="card-body">
            {attendanceTrends.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-graph-up display-4"></i>
                <p>No attendance data available</p>
              </div>
            ) : (
              <div className="trends-container">
                {attendanceTrends.map(trend => (
                  <div key={trend.week_of_reporting} className="trend-item mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-semibold">Week {trend.week_of_reporting}</span>
                      <span className="text-success fw-bold">
                        {parseFloat(trend.avg_attendance).toFixed(1)} students
                      </span>
                    </div>
                    <div className="progress trend-progress mb-1">
                      <div 
                        className="progress-bar"
                        style={{ 
                          width: `${trend.attendance_rate}%`,
                          backgroundColor: trend.attendance_rate >= 80 ? '#28a745' : 
                                         trend.attendance_rate >= 60 ? '#ffc107' : '#dc3545'
                        }}
                      ></div>
                    </div>
                    <div className="d-flex justify-content-between">
                      <small className="text-muted">
                        {trend.report_count} report(s)
                      </small>
                      <small className="text-muted">
                        {parseFloat(trend.attendance_rate).toFixed(1)}% rate
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rating Trends */}
      <div className="col-lg-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-star me-2 text-warning"></i>
              Rating Trends by Week
            </h5>
          </div>
          <div className="card-body">
            {ratingTrends.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-star display-4"></i>
                <p>No rating data available</p>
              </div>
            ) : (
              <div className="rating-trends">
                {ratingTrends.map(trend => (
                  <div key={trend.week_of_reporting} className="rating-item mb-3 p-3 border rounded">
                    <div className="row align-items-center">
                      <div className="col-4">
                        <span className="badge bg-primary">Week {trend.week_of_reporting}</span>
                      </div>
                      <div className="col-4 text-center">
                        <div className="rating-value display-6 fw-bold text-warning">
                          {parseFloat(trend.avg_rating).toFixed(1)}
                        </div>
                        <small className="text-muted">Avg Rating</small>
                      </div>
                      <div className="col-4 text-end">
                        <div className="rating-count">
                          <i className="bi bi-people me-1"></i>
                          {trend.rating_count}
                        </div>
                        <small className="text-muted">Ratings</small>
                      </div>
                    </div>
                    <div className="rating-stars mt-2 text-center">
                      {[1, 2, 3, 4, 5].map(star => (
                        <i
                          key={star}
                          className={`bi bi-star${star <= Math.round(trend.avg_rating) ? '-fill' : ''} me-1 ${star <= Math.round(trend.avg_rating) ? 'text-warning' : 'text-muted'}`}
                        ></i>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="col-12">
        <div className="row">
          <div className="col-md-6">
            <div className="card luct-card">
              <div className="card-body">
                <h6 className="card-title">
                  <i className="bi bi-info-circle me-2 text-primary"></i>
                  Trends Summary
                </h6>
                <div className="summary-stats">
                  {attendanceTrends.length > 0 && (
                    <div className="stat-item d-flex justify-content-between mb-2">
                      <span>Best Attendance Week:</span>
                      <strong>
                        Week {attendanceTrends.reduce((best, current) => 
                          current.attendance_rate > best.attendance_rate ? current : best
                        ).week_of_reporting}
                      </strong>
                    </div>
                  )}
                  {ratingTrends.length > 0 && (
                    <div className="stat-item d-flex justify-content-between mb-2">
                      <span>Highest Rated Week:</span>
                      <strong>
                        Week {ratingTrends.reduce((best, current) => 
                          current.avg_rating > best.avg_rating ? current : best
                        ).week_of_reporting}
                      </strong>
                    </div>
                  )}
                  <div className="stat-item d-flex justify-content-between">
                    <span>Data Period:</span>
                    <strong>
                      {attendanceTrends.length > 0 ? `Week ${attendanceTrends[0].week_of_reporting} - ${attendanceTrends[attendanceTrends.length - 1].week_of_reporting}` : 'N/A'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card luct-card">
              <div className="card-body">
                <h6 className="card-title">
                  <i className="bi bi-lightbulb me-2 text-warning"></i>
                  Insights
                </h6>
                <ul className="insights-list">
                  {attendanceTrends.length > 2 && (
                    <li>Attendance trends are being tracked across {attendanceTrends.length} weeks</li>
                  )}
                  {ratingTrends.some(trend => trend.avg_rating >= 4) && (
                    <li>Several weeks show excellent student satisfaction (4+ stars)</li>
                  )}
                  {attendanceTrends.some(trend => trend.attendance_rate < 60) && (
                    <li>Some weeks show attendance below 60% - may need attention</li>
                  )}
                  <li>Continuous monitoring helps identify patterns and areas for improvement</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportsView = ({ monitoringData }) => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="bi bi-table me-2"></i>
              Detailed Reports Analysis
            </h5>
          </div>
          <div className="card-body">
            {monitoringData?.reports?.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-inbox display-4"></i>
                <p>No reports available for analysis</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>Course</th>
                      <th>Lecturer</th>
                      <th>Faculty</th>
                      <th>Date</th>
                      <th>Week</th>
                      <th>Attendance</th>
                      <th>Rating</th>
                      <th>Topic Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monitoringData?.reports?.map(report => (
                      <tr key={report.id}>
                        <td>
                          <div>
                            <strong>{report.course_code}</strong>
                            <br />
                            <small className="text-muted">{report.course_name}</small>
                          </div>
                        </td>
                        <td>
                          <div className="lecturer-cell">
                            <span className="fw-semibold">{report.lecturer_name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-secondary">{report.faculty_name}</span>
                        </td>
                        <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                        <td>
                          <span className="badge bg-info">Week {report.week_of_reporting}</span>
                        </td>
                        <td>
                          <div>
                            <div className="fw-semibold">
                              {report.actual_students_present}/{report.total_registered_students}
                            </div>
                            <div className="progress sm-progress">
                              <div 
                                className="progress-bar"
                                style={{ 
                                  width: `${(report.actual_students_present / report.total_registered_students) * 100}%`,
                                  backgroundColor: (report.actual_students_present / report.total_registered_students) >= 0.8 ? '#28a745' : 
                                                 (report.actual_students_present / report.total_registered_students) >= 0.6 ? '#ffc107' : '#dc3545'
                                }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="text-center">
                            <span className={`badge ${
                              report.avg_rating >= 4 ? 'bg-success' : 
                              report.avg_rating >= 3 ? 'bg-warning' : 'bg-danger'
                            }`}>
                              {report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A'}
                            </span>
                            <br />
                            <small className="text-muted">({report.rating_count || 0})</small>
                          </div>
                        </td>
                        <td>
                          <div className="topic-preview small" title={report.topic_taught}>
                            {report.topic_taught.length > 80 
                              ? report.topic_taught.substring(0, 80) + '...' 
                              : report.topic_taught
                            }
                          </div>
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
    </div>
  );
};

export default Monitoring;