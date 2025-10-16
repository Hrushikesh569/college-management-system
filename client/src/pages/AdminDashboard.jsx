import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  FaUsers, FaUserGraduate, FaCalendarAlt, 
  FaChartBar, FaPlus, FaEdit, FaTrash 
} from 'react-icons/fa';

const AdminDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    totalEvents: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [teachersRes, studentsRes, eventsRes] = await Promise.all([
        api.get('/admin/teachers'),
        api.get('/admin/students'),
        api.get('/admin/events')
      ]);
      
      setStats({
        totalTeachers: teachersRes.data.length,
        totalStudents: studentsRes.data.length,
        totalEvents: eventsRes.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const isActive = (path) => location.pathname.includes(path);

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <h3>Admin Panel</h3>
          <p>Welcome, {user?.name}</p>
        </div>
        
        <nav className="sidebar-nav">
          <Link 
            to="/admin" 
            className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
          >
            <FaChartBar /> Overview
          </Link>
          <Link 
            to="/admin/teachers" 
            className={`nav-link ${isActive('teachers') ? 'active' : ''}`}
          >
            <FaUsers /> Manage Teachers
          </Link>
          <Link 
            to="/admin/students" 
            className={`nav-link ${isActive('students') ? 'active' : ''}`}
          >
            <FaUserGraduate /> Manage Students
          </Link>
          <Link 
            to="/admin/events" 
            className={`nav-link ${isActive('events') ? 'active' : ''}`}
          >
            <FaCalendarAlt /> Events & Holidays
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<AdminOverview stats={stats} />} />
          <Route path="/teachers" element={<ManageTeachers onUpdate={fetchStats} />} />
          <Route path="/students" element={<ManageStudents onUpdate={fetchStats} />} />
          <Route path="/events" element={<ManageEvents onUpdate={fetchStats} />} />
        </Routes>
      </div>
    </div>
  );
};

const AdminOverview = ({ stats }) => {
  return (
    <div className="overview-container">
      <h2>Dashboard Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>{stats.totalTeachers}</h3>
            <p>Total Teachers</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaUserGraduate />
          </div>
          <div className="stat-info">
            <h3>{stats.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FaCalendarAlt />
          </div>
          <div className="stat-info">
            <h3>{stats.totalEvents}</h3>
            <p>Total Events</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ManageTeachers = ({ onUpdate }) => {
  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    teacherId: '',
    password: '',
    phone: '',
    subject: '',
    class: ''
  });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/admin/teachers');
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      console.log('Submitting teacher form data:', formData);
      await api.post('/admin/teachers', formData);
      setFormData({
        name: '',
        email: '',
        teacherId: '',
        password: '',
        phone: '',
        subject: '',
        class: ''
      });
      setShowForm(false);
      fetchTeachers();
      onUpdate();
    } catch (error) {
      console.error('Error adding teacher:', error);
      console.error('Error details:', error.response?.data);
      const errorMessage = error.response?.data?.message || error.message;
      setError(errorMessage);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await api.delete(`/admin/teachers/${id}`);
        fetchTeachers();
        onUpdate();
      } catch (error) {
        console.error('Error deleting teacher:', error);
      }
    }
  };

  return (
    <div className="manage-container">
      <div className="section-header">
        <h2>Manage Teachers</h2>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-primary"
        >
          <FaPlus /> Add Teacher
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          {error && (
            <div className="error-message" style={{
              color: '#d32f2f',
              backgroundColor: 'transparent',
              padding: '10px',
              borderRadius: '5px',
              marginBottom: '15px',
              border: '1px solid #d32f2f',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {error}
            </div>
          )}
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
                placeholder="Teacher ID"
                value={formData.teacherId}
                onChange={(e) => setFormData({...formData, teacherId: e.target.value})}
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
                placeholder="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="text"
                placeholder="Class"
                value={formData.class}
                onChange={(e) => setFormData({...formData, class: e.target.value})}
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-success">Add Teacher</button>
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
              <th>Teacher ID</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Class</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher._id}>
                <td>{teacher.name}</td>
                <td>{teacher.teacherId}</td>
                <td>{teacher.email}</td>
                <td>{teacher.subject}</td>
                <td>{teacher.class}</td>
                <td>{teacher.phone}</td>
                <td>
                  <button 
                    onClick={() => handleDelete(teacher._id)}
                    className="btn btn-danger btn-sm"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ManageStudents = ({ onUpdate }) => {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rollNumber: '',
    password: '',
    phone: '',
    class: '',
    section: '',
    teacher: ''
  });

  useEffect(() => {
    fetchStudents();
    fetchTeachers();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/students');
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/admin/teachers');
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate form data
    if (!formData.name || !formData.email || !formData.rollNumber || 
        !formData.password || !formData.phone || !formData.class || 
        !formData.section || !formData.teacher) {
      setError('All fields are required');
      return;
    }
    
    try {
      await api.post('/admin/students', formData);
      setFormData({
        name: '',
        email: '',
        rollNumber: '',
        password: '',
        phone: '',
        class: '',
        section: '',
        teacher: ''
      });
      setShowForm(false);
      fetchStudents();
      onUpdate();
    } catch (error) {
      console.error('Error adding student:', error);
      console.error('Error details:', error.response?.data);
      
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join(', ');
        setError(`Validation errors: ${errorMessages}`);
      } else {
        setError(error.response?.data?.message || error.message);
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await api.delete(`/admin/students/${id}`);
        fetchStudents();
        onUpdate();
      } catch (error) {
        console.error('Error deleting student:', error);
      }
    }
  };

  return (
    <div className="manage-container">
      <div className="section-header">
        <h2>Manage Students</h2>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-primary"
        >
          <FaPlus /> Add Student
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          {error && (
            <div className="error-message" style={{
              color: '#d32f2f',
              backgroundColor: 'transparent',
              padding: '10px',
              borderRadius: '5px',
              marginBottom: '15px',
              border: '1px solid #d32f2f',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {error}
            </div>
          )}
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
                placeholder="Class"
                value={formData.class}
                onChange={(e) => setFormData({...formData, class: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="text"
                placeholder="Section"
                value={formData.section}
                onChange={(e) => setFormData({...formData, section: e.target.value})}
                required
              />
              <select
                value={formData.teacher}
                onChange={(e) => setFormData({...formData, teacher: e.target.value})}
                required
              >
                <option value="">Select Teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher._id} value={teacher._id}>
                    {teacher.name} - {teacher.subject} ({teacher.class})
                  </option>
                ))}
              </select>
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
              <th>Class</th>
              <th>Section</th>
              <th>Teacher</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>{student.rollNumber}</td>
                <td>{student.email}</td>
                <td>{student.class}</td>
                <td>{student.section}</td>
                <td>{student.teacher?.name}</td>
                <td>
                  <button 
                    onClick={() => handleDelete(student._id)}
                    className="btn btn-danger btn-sm"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ManageEvents = ({ onUpdate }) => {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    type: 'event'
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/admin/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      console.log('Submitting event form data:', formData);
      await api.post('/admin/events', formData);
      setFormData({
        title: '',
        description: '',
        date: '',
        type: 'event'
      });
      setShowForm(false);
      fetchEvents();
      onUpdate();
    } catch (error) {
      console.error('Error adding event:', error);
      console.error('Error details:', error.response?.data);
      const errorMessage = error.response?.data?.message || error.message;
      setError(errorMessage);
    }
  };

  return (
    <div className="manage-container">
      <div className="section-header">
        <h2>Manage Events & Holidays</h2>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="btn btn-primary"
        >
          <FaPlus /> Add Event
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          {error && (
            <div className="error-message" style={{
              color: '#d32f2f',
              backgroundColor: 'transparent',
              padding: '10px',
              borderRadius: '5px',
              marginBottom: '15px',
              border: '1px solid #d32f2f',
              fontSize: '14px',
              fontWeight: '500'
            }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="add-form">
            <div className="form-row">
              <input
                type="text"
                placeholder="Title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                required
              >
                <option value="event">Event</option>
                <option value="holiday">Holiday</option>
                <option value="exam">Exam</option>
                <option value="meeting">Meeting</option>
              </select>
            </div>
            <div className="form-row">
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
                rows="3"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-success">Add Event</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Date</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td>{event.title}</td>
                <td>
                  <span className={`badge badge-${event.type}`}>
                    {event.type}
                  </span>
                </td>
                <td>{new Date(event.date).toLocaleDateString()}</td>
                <td>{event.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;