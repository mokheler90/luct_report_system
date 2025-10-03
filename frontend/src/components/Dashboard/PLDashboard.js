import React, { useState, useEffect } from 'react';
import { monitoringAPI, reportsAPI, coursesAPI } from '../../services/api';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorAlert from '../Common/ErrorAlert';

const PLDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [monitoringData, setMonitoringData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Course form state
  const [courseForm, setCourseForm] = useState({
    course_name: '',
    course_code: '',
    lecturer_id: '',
    stream: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'overview') {
        const monitoringRes = await monitoringAPI.getMonitoringData();
        if (monitoringRes.data.success) {
          setMonitoringData(monitoringRes.data.data);
        }
      } else if (activeTab === 'courses') {
        const [coursesRes, lecturersRes] = await Promise.all([
          coursesAPI.getAllCourses(),
          coursesAPI.getLecturers()
        ]);

        if (coursesRes.data.success) {
          setCourses(coursesRes.data.data.courses);
        }

        if (lecturersRes.data.success) {
          setLecturers(lecturersRes.data.data.lecturers);
        }
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await coursesAPI.createCourse(courseForm);
      alert('Course created successfully!');
      setCourseForm({ course_name: '', course_code: '', lecturer_id: '', stream: '' });
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create course.');
    }
  };

  const assignLecturer = async (courseId, lecturerId) => {
    try {
      await coursesAPI.assignLecturer({
        course_id: courseId,
        lecturer_id: lecturerId
      });
      alert('Lecturer assigned successfully!');
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to assign lecturer.');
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

  if (loading && activeTab === 'overview') {
    return <LoadingSpinner text="Loading program dashboard..." />;
  }

  const stats = monitoringData?.statistics || {};

  return (
    <div className="row mt-4">
      <ErrorAlert message={error} />

      {/* Navigation Tabs */}
      <div className="col-12 mb-4">
        <div className="card luct-card">
          <div className="card-body">
            <ul className="nav nav-pills nav-fill">
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  <i className="bi bi-speedometer2 me-2"></i>
                  Program Overview
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'courses' ? 'active' : ''}`}
                  onClick={() => setActiveTab('courses')}
                >
                  <i className="bi bi-book me-2"></i>
                  Course Management
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="col-12">
        {activeTab === 'overview' && (
          <OverviewTab 
            stats={stats}
            monitoringData={monitoringData}
            onExport={exportToExcel}
            onRefresh={fetchDashboardData}
          />
        )}

        {activeTab === 'courses' && (
          <CoursesTab 
            courses={courses}
            lecturers={lecturers}
            courseForm={courseForm}
            setCourseForm={setCourseForm}
            onCreateCourse={handleCreateCourse}
            onAssignLecturer={assignLecturer}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

const OverviewTab = ({ stats, monitoringData, onExport, onRefresh }) => {
  return (
    <div className="row">
      {/* Statistics */}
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
                  Program reports
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card success h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                  Total Courses
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.totalCourses || 0}
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-book me-1"></i>
                  Active courses
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card warning h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                  Avg Attendance
                </div>
                <div className="h5 mb-0 font-weight-bold text-gray-800">
                  {stats.attendanceRate || '0%'}
                </div>
                <div className="mt-2 text-muted text-xs">
                  <i className="bi bi-people me-1"></i>
                  Program average
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6 mb-4">
            <div className="card stat-card info h-100">
              <div className="card-body">
                <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                  Actions
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  <button className="btn btn-sm btn-success" onClick={onExport}>
                    <i className="bi bi-download me-1"></i>
                    Export
                  </button>
                  <button className="btn btn-sm btn-outline-primary" onClick={onRefresh}>
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Refresh
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="col-12">
        <div className="card luct-card">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-list-ul me-2"></i>
              Program Reports Overview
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
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Course</th>
                      <th>Lecturer</th>
                      <th>Faculty</th>
                      <th>Date</th>
                      <th>Week</th>
                      <th>Attendance</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monitoringData?.reports?.slice(0, 15).map(report => (
                      <tr key={report.id}>
                        <td>
                          <div>
                            <strong>{report.course_code}</strong>
                            <br />
                            <small className="text-muted">{report.course_name}</small>
                          </div>
                        </td>
                        <td>{report.lecturer_name}</td>
                        <td>
                          <span className="badge bg-secondary">{report.faculty_name}</span>
                        </td>
                        <td>{new Date(report.date_of_lecture).toLocaleDateString()}</td>
                        <td>Week {report.week_of_reporting}</td>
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

const CoursesTab = ({ 
  courses, 
  lecturers, 
  courseForm, 
  setCourseForm, 
  onCreateCourse, 
  onAssignLecturer,
  loading 
}) => {
  return (
    <div className="row">
      {/* Create Course Form */}
      <div className="col-lg-6 mb-4">
        <div className="card luct-card h-100">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-plus-circle me-2"></i>
              Create New Course
            </h6>
          </div>
          <div className="card-body">
            <form onSubmit={onCreateCourse}>
              <div className="mb-3">
                <label className="form-label">Course Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.course_name}
                  onChange={(e) => setCourseForm({...courseForm, course_name: e.target.value})}
                  required
                  placeholder="e.g., Web Application Development"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.course_code}
                  onChange={(e) => setCourseForm({...courseForm, course_code: e.target.value})}
                  required
                  placeholder="e.g., DIWA2110"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Stream</label>
                <input
                  type="text"
                  className="form-control"
                  value={courseForm.stream}
                  onChange={(e) => setCourseForm({...courseForm, stream: e.target.value})}
                  required
                  placeholder="e.g., ICT, Business ICT"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Assign Lecturer (Optional)</label>
                <select
                  className="form-select"
                  value={courseForm.lecturer_id}
                  onChange={(e) => setCourseForm({...courseForm, lecturer_id: e.target.value})}
                >
                  <option value="">Select Lecturer</option>
                  {lecturers.map(lecturer => (
                    <option key={lecturer.id} value={lecturer.id}>
                      {lecturer.name} ({lecturer.faculty})
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Create Course
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Courses List */}
      <div className="col-lg-6">
        <div className="card luct-card">
          <div className="card-header">
            <h6 className="m-0 font-weight-bold text-primary">
              <i className="bi bi-list-check me-2"></i>
              Program Courses ({courses.length})
            </h6>
          </div>
          <div className="card-body">
            {loading ? (
              <LoadingSpinner text="Loading courses..." />
            ) : courses.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-book display-4"></i>
                <p>No courses created yet</p>
              </div>
            ) : (
              <div className="courses-list">
                {courses.map(course => (
                  <div key={course.id} className="course-item mb-3 p-3 border rounded">
                    <div className="row align-items-center">
                      <div className="col-md-6">
                        <h6 className="mb-1">{course.course_code}</h6>
                        <p className="mb-1 text-muted small">{course.course_name}</p>
                        <span className="badge bg-light text-dark">{course.stream}</span>
                      </div>
                      <div className="col-md-4">
                        <div className="lecturer-info">
                          <small className="text-muted d-block">Lecturer</small>
                          <span className={course.lecturer_name ? 'text-primary' : 'text-muted'}>
                            {course.lecturer_name || 'Unassigned'}
                          </span>
                        </div>
                      </div>
                      <div className="col-md-2">
                        <select 
                          className="form-select form-select-sm"
                          value={course.lecturer_id || ''}
                          onChange={(e) => onAssignLecturer(course.id, e.target.value)}
                        >
                          <option value="">Assign</option>
                          {lecturers.map(lecturer => (
                            <option key={lecturer.id} value={lecturer.id}>
                              {lecturer.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PLDashboard;