import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  FaUserGraduate, FaCalendarCheck, FaChartLine, 
  FaChartBar, FaPlus, FaEdit, FaCheck, FaTimes 
} from 'react-icons/fa';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.includes(path);

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <h3>Teacher Panel</h3>
          <p>Welcome, {user?.name}</p>
          <div className="teacher-info">
            <p><strong>Subject:</strong> {user?.subject}</p>
            <p><strong>Class:</strong> {user?.class}</p>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <Link 
            to="/teacher" 
            className={`nav-link ${location.pathname === '/teacher' ? 'active' : ''}`}
          >
            <FaChartBar /> Overview
          </Link>
          <Link 
            to="/teacher/students" 
            className={`nav-link ${isActive('students') ? 'active' : ''}`}
          >
            <FaUserGraduate /> My Students
          </Link>
          <Link 
            to="/teacher/attendance" 
            className={`nav-link ${isActive('attendance') ? 'active' : ''}`}
          >
            <FaCalendarCheck /> Attendance
          </Link>
          <Link 
            to="/teacher/marks" 
            className={`nav-link ${isActive('marks') ? 'active' : ''}`}
          >
            <FaChartLine /> Marks
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<TeacherOverview />} />
          <Route path="/students" element={<ManageStudents />} />
          <Route path="/attendance" element={<ManageAttendance />} />
          <Route path="/marks" element={<ManageMarks />} />
        </Routes>
      </div>
    </div>
  );
};

const TeacherOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    todayAttendance: 0,
    averageAttendance: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
    fetchUpcomingEvents();
  }, []);

  const fetchStats = async () => {
    try {
      const studentsRes = await api.get('/teacher/students');
      const today = new Date().toISOString().split('T')[0];
      const attendanceRes = await api.get(`/teacher/attendance?date=${today}`);
      
      setStats({
        totalStudents: studentsRes.data.length,
        todayAttendance: attendanceRes.data.length,
        averageAttendance: 85 // This would be calculated from actual data
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const attendanceRes = await api.get('/teacher/attendance');
      const marksRes = await api.get('/teacher/marks');
      
      // Combine and sort recent activities
      const activities = [
        ...attendanceRes.data.slice(0, 5).map(item => ({
          type: 'attendance',
          date: item.date,
          description: `Attendance marked for ${item.student.name}`,
          status: item.status
        })),
        ...marksRes.data.slice(0, 5).map(item => ({
          type: 'marks',
          date: item.examDate,
          description: `Marks added for ${item.student.name} - ${item.subject}`,
          grade: item.grade
        }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);
      
      setRecentActivity(activities);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    }
  };

  const fetchUpcomingEvents = async () => {
    try {
      const response = await api.get('/teacher/events');
      setUpcomingEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  return (
    <div className="overview-container">
      <h2>Teacher Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUserGraduate />
          </div>
          <div className="stat-info">
            <h3>{stats.totalStudents}</h3>
            <p>My Students</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaCalendarCheck />
          </div>
          <div className="stat-info">
            <h3>{stats.todayAttendance}</h3>
            <p>Today's Attendance</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-info">
            <h3>{stats.averageAttendance}%</h3>
            <p>Average Attendance</p>
          </div>
        </div>
      </div>

      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          {recentActivity.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {activity.type === 'attendance' ? <FaCalendarCheck /> : <FaChartLine />}
              </div>
              <div className="activity-content">
                <p>{activity.description}</p>
                <small>{new Date(activity.date).toLocaleDateString()}</small>
              </div>
              {activity.status && (
                <span className={`status-badge ${activity.status}`}>
                  {activity.status}
                </span>
              )}
              {activity.grade && (
                <span className={`grade-badge grade-${activity.grade.toLowerCase()}`}>
                  {activity.grade}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="events-section">
        <h3>Upcoming Events & Holidays</h3>
        <div className="events-list">
          {upcomingEvents.map((event, index) => (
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
  );
};

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rollNumber: '',
    password: '',
    phone: '',
    section: '',
    parentEmail: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teacher/students', formData);
      setFormData({
        name: '',
        email: '',
        rollNumber: '',
        password: '',
        phone: '',
        section: '',
        parentEmail: ''
      });
      setShowForm(false);
      fetchStudents();
    } catch (error) {
      console.error('Error adding student:', error);
    }
  };

  const updateParentEmail = async (studentId, parentEmail) => {
    try {
      await api.put(`/teacher/students/${studentId}/parent-email`, { parentEmail });
      fetchStudents();
    } catch (error) {
      console.error('Error updating parent email:', error);
    }
  };

  return (
    <div className="manage-container">
      <div className="section-header">
        <h2>My Students</h2>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-primary"
        >
          <FaPlus /> Add Student
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit} className="add-form">
            <div className="form-row">
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="text"
                placeholder="Roll Number"
                value={formData.rollNumber}
                onChange={(e) => setFormData({...formData, rollNumber: e.target.value})}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="text"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Section"
                value={formData.section}
                onChange={(e) => setFormData({...formData, section: e.target.value})}
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-success">Add Student</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Email</th>
              <th>Section</th>
              <th>Phone</th>
              <th>Parent Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>{student.rollNumber}</td>
                <td>{student.email}</td>
                <td>{student.section}</td>
                <td>{student.phone}</td>
                <td>
                  {editingStudent === student._id && !student.parentEmail ? (
                    <div className="inline-edit">
                      <input
                        type="email"
                        defaultValue={student.parentEmail}
                        onBlur={(e) => {
                          updateParentEmail(student._id, e.target.value);
                          setEditingStudent(null);
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            updateParentEmail(student._id, e.target.value);
                            setEditingStudent(null);
                          }
                        }}
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div 
                      onClick={() => !student.parentEmail && setEditingStudent(student._id)} 
                      className={student.parentEmail ? "parent-email-readonly" : "editable-field"}
                    >
                      {student.parentEmail || 'Click to add'}
                    </div>
                  )}
                </td>
                <td>
                  {!student.parentEmail && (
                    <button 
                      onClick={() => setEditingStudent(student._id)}
                      className="btn btn-primary btn-sm"
                    >
                      <FaEdit />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ManageAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [subject, setSubject] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchStudents();
    if (subject) {
      fetchAttendance();
    }
  }, [selectedDate, subject]);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students');
      setStudents(response.data);
      setSubject(user?.subject || '');
      // Initialize attendance data
      setAttendanceData(response.data.map(student => ({
        studentId: student._id,
        status: 'present',
        remarks: ''
      })));
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const response = await api.get(`/teacher/attendance?date=${selectedDate}&subject=${subject}`);
      const existingAttendance = response.data;
      
      // Update attendance data with existing records
      setAttendanceData(students.map(student => {
        const existing = existingAttendance.find(att => att.student._id === student._id);
        return {
          studentId: student._id,
          status: existing?.status || 'present',
          remarks: existing?.remarks || ''
        };
      }));
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const updateAttendanceStatus = (studentId, status) => {
    setAttendanceData(prev => 
      prev.map(item => 
        item.studentId === studentId 
          ? { ...item, status }
          : item
      )
    );
  };

  const updateRemarks = (studentId, remarks) => {
    setAttendanceData(prev => 
      prev.map(item => 
        item.studentId === studentId 
          ? { ...item, remarks }
          : item
      )
    );
  };

  const submitAttendance = async () => {
    try {
      await api.post('/teacher/attendance', {
        students: attendanceData,
        date: selectedDate,
        subject
      });
      alert('Attendance marked successfully!');
    } catch (error) {
      console.error('Error submitting attendance:', error);
      alert('Error marking attendance. Please try again.');
    }
  };

  return (
    <div className="attendance-container">
      <div className="section-header">
        <h2>Mark Attendance</h2>
        <div className="attendance-controls">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <button onClick={submitAttendance} className="btn btn-success">
            Save Attendance
          </button>
        </div>
      </div>

      <div className="attendance-table">
        <table className="data-table">
          <thead>
            <tr>
              <th>Roll Number</th>
              <th>Name</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const attendance = attendanceData.find(att => att.studentId === student._id);
              return (
                <tr key={student._id}>
                  <td>{student.rollNumber}</td>
                  <td>{student.name}</td>
                  <td>
                    <div className="status-buttons">
                      <button
                        className={`status-btn ${attendance?.status === 'present' ? 'active' : ''}`}
                        onClick={() => updateAttendanceStatus(student._id, 'present')}
                      >
                        <FaCheck /> Present
                      </button>
                      <button
                        className={`status-btn ${attendance?.status === 'absent' ? 'active' : ''}`}
                        onClick={() => updateAttendanceStatus(student._id, 'absent')}
                      >
                        <FaTimes /> Absent
                      </button>
                      <button
                        className={`status-btn ${attendance?.status === 'late' ? 'active' : ''}`}
                        onClick={() => updateAttendanceStatus(student._id, 'late')}
                      >
                        Late
                      </button>
                    </div>
                  </td>
                  <td>
                    <input
                      type="text"
                      placeholder="Remarks"
                      value={attendance?.remarks || ''}
                      onChange={(e) => updateRemarks(student._id, e.target.value)}
                      className="remarks-input"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ManageMarks = () => {
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    subject: '',
    examType: 'quiz',
    totalMarks: '',
    obtainedMarks: '',
    examDate: '',
    remarks: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchStudents();
    fetchMarks();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teacher/students');
      setStudents(response.data);
      setFormData(prev => ({ ...prev, subject: user?.subject || '' }));
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchMarks = async () => {
    try {
      const response = await api.get('/teacher/marks');
      setMarks(response.data);
    } catch (error) {
      console.error('Error fetching marks:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teacher/marks', formData);
      setFormData({
        studentId: '',
        subject: user?.subject || '',
        examType: 'quiz',
        totalMarks: '',
        obtainedMarks: '',
        examDate: '',
        remarks: ''
      });
      setShowForm(false);
      fetchMarks();
    } catch (error) {
      console.error('Error adding marks:', error);
    }
  };

  return (
    <div className="marks-container">
      <div className="section-header">
        <h2>Manage Marks</h2>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-primary"
        >
          <FaPlus /> Add Marks
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit} className="add-form">
            <div className="form-row">
              <select
                value={formData.studentId}
                onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                required
              >
                <option value="">Select Student</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.rollNumber} - {student.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <select
                value={formData.examType}
                onChange={(e) => setFormData({...formData, examType: e.target.value})}
                required
              >
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
                <option value="project">Project</option>
              </select>
              <input
                type="date"
                value={formData.examDate}
                onChange={(e) => setFormData({...formData, examDate: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="number"
                placeholder="Total Marks"
                value={formData.totalMarks}
                onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
                required
              />
              <input
                type="number"
                placeholder="Obtained Marks"
                value={formData.obtainedMarks}
                onChange={(e) => setFormData({...formData, obtainedMarks: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <textarea
                placeholder="Remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                rows="2"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-success">Add Marks</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll Number</th>
              <th>Subject</th>
              <th>Exam Type</th>
              <th>Marks</th>
              <th>Percentage</th>
              <th>Grade</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((mark) => (
              <tr key={mark._id}>
                <td>{mark.student?.name}</td>
                <td>{mark.student?.rollNumber}</td>
                <td>{mark.subject}</td>
                <td>{mark.examType}</td>
                <td>{mark.obtainedMarks}/{mark.totalMarks}</td>
                <td>{mark.percentage}%</td>
                <td>
                  <span className={`grade-badge grade-${mark.grade.toLowerCase()}`}>
                    {mark.grade}
                  </span>
                </td>
                <td>{new Date(mark.examDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeacherDashboard;