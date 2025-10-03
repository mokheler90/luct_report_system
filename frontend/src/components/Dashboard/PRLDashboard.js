import React, { useState, useEffect } from 'react';
import { monitoringAPI, reportsAPI } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';

const PRLDashboard = () => {
  const [monitoringData, setMonitoringData] = useState(null);
  const [attendanceTrends, setAttendanceTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);
      setError('');

      const [monitoringRes, trendsRes] = await Promise.all([
        monitoringAPI.getMonitoringData(),
        monitoringAPI.getAttendanceTrends()
      ]);

      if (monitoringRes.data.success) {
        setMonitoringData(monitoringRes.data.data);
      }

      if (trendsRes.data.success) {
        setAttendanceTrends(trendsRes.data.data.trends);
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
      link.setAttribute('download', `luct_reports_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      alert('Error exporting to Excel: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading monitoring dashboard..." />;
  }

  const stats = monitoringData?.statistics || {};

  return (
    <div className="row mt-4">
      <ErrorAlert message={error} />

      {/* Statistics Overview */}
      <div className="col-12 mb-4">
        <div className="row">
          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                  Total Reports
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.totalReports || 0}
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-file-text me-1"></i>
                  All faculty reports
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card success h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                  Total Students
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.totalStudents || 0}
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-people me-1"></i>
                  Overall attendance
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card warning h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                  Avg Attendance Rate
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.attendanceRate || '0%'}
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-graph-up me-1"></i>
                  Faculty average
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card info h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                  Avg Rating
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.avgRating || 0}/5
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-star me-1"></i>
                  Student feedback
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="col-12 mb-4">
        <div className="card luct-card">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h6 className="mb-0">
                  <i className="bi bi-speedometer2 me-2"></i>
                  Faculty Monitoring Dashboard
                </h6>
              </div>
              <div className="col-md-4 text-end">
                <button 
                  className="btn btn-success me-2"
                  onClick={exportToExcel}
                >
                  <i className="bi bi-download me-1"></i>
                  Export to Excel
                </button>
                <button 
                  className="btn btn-outline-primary"
                  onClick={fetchMonitoringData}
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Trends */}
      <div className="col-md-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-graph-up me-2"></i>
              Weekly Attendance Trends
            </h6>
          </div>
          <div className="card-body">
            {attendanceTrends.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-graph-up display-4"></i>
                <p>No attendance data available</p>
              </div>
            ) : (
              <div className="trends-list">
                {attendanceTrends.map(trend => (
                  <div key={trend.week_of_reporting} className="trend-item">
                    <div className="trend-header">
                      <span className="trend-week">Week {trend.week_of_reporting}</span>
                      <span className="trend-value">
                        {parseFloat(trend.avg_attendance).toFixed(1)} students
                      </span>
                    </div>
                    <div className="progress trend-progress">
                      <div 
                        className="progress-bar"
                        style={{ 
                          width: `${trend.attendance_rate}%`,
                          backgroundColor: trend.attendance_rate >= 80 ? '#28a745' : 
                                         trend.attendance_rate >= 60 ? '#ffc107' : '#dc3545'
                        }}
                      ></div>
                    </div>
                    <div className="trend-footer text-muted">
                      {parseFloat(trend.attendance_rate).toFixed(1)}% attendance rate
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course Performance */}
      <div className="col-md-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-book me-2"></i>
              Course Performance
            </h6>
          </div>
          <div className="card-body">
            {monitoringData?.courseStatistics?.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-book display-4"></i>
                <p>No course data available</p>
              </div>
            ) : (
              <div className="course-performance">
                {monitoringData?.courseStatistics?.map(course => (
                  <div key={course.course_code} className="course-item">
                    <div className="course-info">
                      <strong>{course.course_code}</strong>
                      <small className="text-muted d-block">{course.course_name}</small>
                    </div>
                    <div className="course-stats">
                      <div className="stat">
                        <span className="value">{course.total_reports}</span>
                        <span className="label">Reports</span>
                      </div>
                      <div className="stat">
                        <span className="value">{course.attendance_rate}%</span>
                        <span className="label">Attendance</span>
                      </div>
                      <div className="stat">
                        <span className="value">{course.avg_rating}/5</span>
                        <span className="label">Rating</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-list-ul me-2"></i>
              Recent Faculty Reports
            </h6>
          </div>
          <div className="card-body">
            {monitoringData?.reports?.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-inbox display-4"></i>
                <p>No reports available</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-hover">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Lecturer</th>
                      <th>Date</th>
                      <th>Week</th>
                      <th>Attendance</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monitoringData?.reports?.slice(0, 10).map(report => (
                      <tr key={report.id}>
                        <td>
                          <div>
                            <strong>{report.course_code}</strong>
                            <br />
                            <small className="text-muted">{report.course_name}</small>
                          </div>
                        </td>
                        <td>{report.lecturer_name}</td>
                        <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                        <td>Week {report.week_of_reporting}</td>
                        <td>
                          {report.actual_students_present}/{report.total_registered_students}
                          <br />
                          <small className="text-muted">
                            ({((report.actual_students_present / report.total_registered_students) * 100).toFixed(1)}%)
                          </small>
                        </td>
                        <td>
                          <span className={`badge ${
                            report.avg_rating >= 4 ? 'bg-success' : 
                            report.avg_rating >= 3 ? 'bg-warning' : 'bg-danger'
                          }`}>
                            {report.avg_rating ? report.avg_rating.toFixed(1) : 'N/A'}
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
    </div>
  );
};

export default PRLDashboard;