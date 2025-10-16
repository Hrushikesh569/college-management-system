import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  FaCalendarCheck, FaChartLine, FaUser, FaCalendarAlt,
  FaGraduationCap, FaClipboardList
} from 'react-icons/fa';

const StudentDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.includes(path);

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <h3>Student Portal</h3>
          <p>Welcome, {user?.name}</p>
          <div className="student-info">
            <p><strong>Roll Number:</strong> {user?.rollNumber}</p>
            <p><strong>Class:</strong> {user?.class} - {user?.section}</p>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <Link 
            to="/student" 
            className={`nav-link ${location.pathname === '/student' ? 'active' : ''}`}
          >
            <FaGraduationCap /> Dashboard
          </Link>
          <Link 
            to="/student/attendance" 
            className={`nav-link ${isActive('attendance') ? 'active' : ''}`}
          >
            <FaCalendarCheck /> My Attendance
          </Link>
          <Link 
            to="/student/marks" 
            className={`nav-link ${isActive('marks') ? 'active' : ''}`}
          >
            <FaChartLine /> My Marks
          </Link>
          <Link 
            to="/student/profile" 
            className={`nav-link ${isActive('profile') ? 'active' : ''}`}
          >
            <FaUser /> My Profile
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<StudentOverview />} />
          <Route path="/attendance" element={<StudentAttendance />} />
          <Route path="/marks" element={<StudentMarks />} />
          <Route path="/profile" element={<StudentProfile />} />
        </Routes>
      </div>
    </div>
  );
};

const StudentOverview = () => {
  const [dashboardData, setDashboardData] = useState({
    recentAttendance: [],
    recentMarks: [],
    upcomingEvents: [],
    attendancePercentage: 0,
    totalClasses: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/student/dashboard');
      setDashboardData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="overview-container">
      <h2>My Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaCalendarCheck />
          </div>
          <div className="stat-info">
            <h3>{dashboardData.attendancePercentage}%</h3>
            <p>Attendance Rate</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaClipboardList />
          </div>
          <div className="stat-info">
            <h3>{dashboardData.totalClasses}</h3>
            <p>Total Classes (30 days)</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-info">
            <h3>{dashboardData.recentMarks.length}</h3>
            <p>Recent Exams</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section">
          <h3>Recent Attendance</h3>
          <div className="attendance-list">
            {dashboardData.recentAttendance.slice(0, 5).map((attendance, index) => (
              <div key={index} className="attendance-item">
                <div className="attendance-date">
                  {new Date(attendance.date).toLocaleDateString()}
                </div>
                <div className="attendance-subject">{attendance.subject}</div>
                <div className={`attendance-status ${attendance.status}`}>
                  {attendance.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h3>Recent Marks</h3>
          <div className="marks-list">
            {dashboardData.recentMarks.map((mark, index) => (
              <div key={index} className="mark-item">
                <div className="mark-subject">{mark.subject}</div>
                <div className="mark-type">{mark.examType}</div>
                <div className="mark-score">
                  {mark.obtainedMarks}/{mark.totalMarks}
                </div>
                <div className={`mark-grade grade-${mark.grade.toLowerCase()}`}>
                  {mark.grade}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h3>Upcoming Events</h3>
          <div className="events-list">
            {dashboardData.upcomingEvents.map((event, index) => (
              <div key={index} className="event-item">
                <div className="event-date">
                  {new Date(event.date).toLocaleDateString()}
                </div>
                <div className="event-details">
                  <h4>{event.title}</h4>
                  <p>{event.description}</p>
                  <span className={`event-type ${event.type}`}>{event.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentAttendance = () => {
  const [attendanceData, setAttendanceData] = useState({
    attendance: [],
    statistics: {
      totalClasses: 0,
      presentClasses: 0,
      absentClasses: 0,
      lateClasses: 0,
      attendancePercentage: 0
    }
  });
  const [filters, setFilters] = useState({
    subject: '',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  const fetchAttendance = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await api.get(`/student/attendance?${params}`);
      setAttendanceData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="attendance-container">
      <div className="section-header">
        <h2>My Attendance</h2>
        <div className="filters">
          <input
            type="text"
            name="subject"
            placeholder="Filter by subject"
            value={filters.subject}
            onChange={handleFilterChange}
          />
          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
          />
          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
          />
        </div>
      </div>

      <div className="attendance-stats">
        <div className="stat-card">
          <h3>Total Classes</h3>
          <p>{attendanceData.statistics.totalClasses}</p>
        </div>
        <div className="stat-card">
          <h3>Present</h3>
          <p>{attendanceData.statistics.presentClasses}</p>
        </div>
        <div className="stat-card">
          <h3>Absent</h3>
          <p>{attendanceData.statistics.absentClasses}</p>
        </div>
        <div className="stat-card">
          <h3>Late</h3>
          <p>{attendanceData.statistics.lateClasses}</p>
        </div>
        <div className="stat-card attendance-percentage">
          <h3>Attendance Rate</h3>
          <p>{attendanceData.statistics.attendancePercentage}%</p>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {attendanceData.attendance.map((record, index) => (
              <tr key={index}>
                <td>{new Date(record.date).toLocaleDateString()}</td>
                <td>{record.subject}</td>
                <td>{record.teacher?.name}</td>
                <td>
                  <span className={`status-badge ${record.status}`}>
                    {record.status}
                  </span>
                </td>
                <td>{record.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentMarks = () => {
  const [marksData, setMarksData] = useState({
    marks: [],
    statistics: {
      totalExams: 0,
      totalMarks: 0,
      totalObtained: 0,
      overallPercentage: 0,
      subjectStats: {}
    }
  });
  const [filters, setFilters] = useState({
    subject: '',
    examType: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarks();
  }, [filters]);

  const fetchMarks = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.examType) params.append('examType', filters.examType);

      const response = await api.get(`/student/marks?${params}`);
      setMarksData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching marks:', error);
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="marks-container">
      <div className="section-header">
        <h2>My Marks</h2>
        <div className="filters">
          <select
            name="subject"
            value={filters.subject}
            onChange={handleFilterChange}
          >
            <option value="">All Subjects</option>
            {Object.keys(marksData.statistics.subjectStats).map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
          <select
            name="examType"
            value={filters.examType}
            onChange={handleFilterChange}
          >
            <option value="">All Exam Types</option>
            <option value="quiz">Quiz</option>
            <option value="assignment">Assignment</option>
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
            <option value="project">Project</option>
          </select>
        </div>
      </div>

      <div className="marks-stats">
        <div className="overall-stats">
          <h3>Overall Performance</h3>
          <div className="stat-grid">
            <div className="stat-item">
              <span>Total Exams:</span>
              <span>{marksData.statistics.totalExams}</span>
            </div>
            <div className="stat-item">
              <span>Overall Percentage:</span>
              <span>{marksData.statistics.overallPercentage}%</span>
            </div>
          </div>
        </div>

        <div className="subject-stats">
          <h3>Subject-wise Performance</h3>
          {Object.entries(marksData.statistics.subjectStats).map(([subject, stats]) => (
            <div key={subject} className="subject-stat">
              <div className="subject-name">{subject}</div>
              <div className="subject-percentage">{stats.percentage}%</div>
              <div className="subject-exams">({stats.examCount} exams)</div>
            </div>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Subject</th>
              <th>Exam Type</th>
              <th>Teacher</th>
              <th>Marks</th>
              <th>Percentage</th>
              <th>Grade</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {marksData.marks.map((mark, index) => (
              <tr key={index}>
                <td>{new Date(mark.examDate).toLocaleDateString()}</td>
                <td>{mark.subject}</td>
                <td>{mark.examType}</td>
                <td>{mark.teacher?.name}</td>
                <td>{mark.obtainedMarks}/{mark.totalMarks}</td>
                <td>{mark.percentage}%</td>
                <td>
                  <span className={`grade-badge grade-${mark.grade.toLowerCase()}`}>
                    {mark.grade}
                  </span>
                </td>
                <td>{mark.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchUpcomingEvents();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/student/profile');
      setProfile(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setLoading(false);
    }
  };

  const fetchUpcomingEvents = async () => {
    try {
      const response = await api.get('/student/events');
      setUpcomingEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-section">
        <h2>My Profile</h2>
        
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              <FaUser />
            </div>
            <div className="profile-info">
              <h3>{profile?.name}</h3>
              <p>Roll Number: {profile?.rollNumber}</p>
              <p>Class: {profile?.class} - {profile?.section}</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-row">
              <span className="label">Email:</span>
              <span className="value">{profile?.email}</span>
            </div>
            <div className="detail-row">
              <span className="label">Phone:</span>
              <span className="value">{profile?.phone}</span>
            </div>
            <div className="detail-row">
              <span className="label">Class Teacher:</span>
              <span className="value">{profile?.teacher?.name}</span>
            </div>
            <div className="detail-row">
              <span className="label">Subject:</span>
              <span className="value">{profile?.teacher?.subject}</span>
            </div>
            <div className="detail-row">
              <span className="label">Parent Email:</span>
              <span className="value">{profile?.parentEmail || 'Not provided'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="events-section">
        <h3>Upcoming Events</h3>
        <div className="events-list">
          {upcomingEvents.map((event, index) => (
            <div key={index} className="event-card">
              <div className="event-header">
                <h4>{event.title}</h4>
                <span className={`event-type ${event.type}`}>{event.type}</span>
              </div>
              <p className="event-description">{event.description}</p>
              <div className="event-date">
                <FaCalendarAlt />
                {new Date(event.date).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;