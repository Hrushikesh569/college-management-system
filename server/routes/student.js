const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Event = require('../models/Event');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);
router.use(authorize('student'));

// @desc    Get student's attendance
// @route   GET /api/student/attendance
// @access  Private (Student only)
router.get('/attendance', async (req, res) => {
  try {
    const { subject, startDate, endDate } = req.query;
    
    const query = { student: req.user._id };
    if (subject) query.subject = subject;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(query)
      .populate('teacher', 'name')
      .sort({ date: -1 });

    // Calculate attendance statistics
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(record => record.status === 'present').length;
    const absentClasses = attendance.filter(record => record.status === 'absent').length;
    const lateClasses = attendance.filter(record => record.status === 'late').length;
    const attendancePercentage = totalClasses > 0 ? ((presentClasses + lateClasses) / totalClasses * 100).toFixed(2) : 0;

    res.json({
      attendance,
      statistics: {
        totalClasses,
        presentClasses,
        absentClasses,
        lateClasses,
        attendancePercentage
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get student's marks
// @route   GET /api/student/marks
// @access  Private (Student only)
router.get('/marks', async (req, res) => {
  try {
    const { subject, examType } = req.query;
    
    const query = { student: req.user._id };
    if (subject) query.subject = subject;
    if (examType) query.examType = examType;

    const marks = await Marks.find(query)
      .populate('teacher', 'name')
      .sort({ examDate: -1 });

    // Calculate marks statistics
    const totalExams = marks.length;
    const totalMarks = marks.reduce((sum, mark) => sum + mark.totalMarks, 0);
    const totalObtained = marks.reduce((sum, mark) => sum + mark.obtainedMarks, 0);
    const overallPercentage = totalMarks > 0 ? ((totalObtained / totalMarks) * 100).toFixed(2) : 0;

    // Subject-wise statistics
    const subjectStats = {};
    marks.forEach(mark => {
      if (!subjectStats[mark.subject]) {
        subjectStats[mark.subject] = {
          totalMarks: 0,
          obtainedMarks: 0,
          examCount: 0
        };
      }
      subjectStats[mark.subject].totalMarks += mark.totalMarks;
      subjectStats[mark.subject].obtainedMarks += mark.obtainedMarks;
      subjectStats[mark.subject].examCount += 1;
    });

    // Calculate percentage for each subject
    Object.keys(subjectStats).forEach(subject => {
      const stats = subjectStats[subject];
      stats.percentage = ((stats.obtainedMarks / stats.totalMarks) * 100).toFixed(2);
    });

    res.json({
      marks,
      statistics: {
        totalExams,
        totalMarks,
        totalObtained,
        overallPercentage,
        subjectStats
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get student's profile
// @route   GET /api/student/profile
// @access  Private (Student only)
router.get('/profile', async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate('teacher', 'name teacherId subject')
      .select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get events and holidays
// @route   GET /api/student/events
// @access  Private (Student only)
router.get('/events', async (req, res) => {
  try {
    const events = await Event.find({ 
      isActive: true,
      date: { $gte: new Date() }
    })
    .sort({ date: 1 })
    .limit(10);

    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get dashboard data
// @route   GET /api/student/dashboard
// @access  Private (Student only)
router.get('/dashboard', async (req, res) => {
  try {
    const studentId = req.user._id;
    
    // Get recent attendance (last 10 records)
    const recentAttendance = await Attendance.find({ student: studentId })
      .populate('teacher', 'name')
      .sort({ date: -1 })
      .limit(10);

    // Get recent marks (last 5 records)
    const recentMarks = await Marks.find({ student: studentId })
      .populate('teacher', 'name')
      .sort({ examDate: -1 })
      .limit(5);

    // Get upcoming events
    const upcomingEvents = await Event.find({ 
      isActive: true,
      date: { $gte: new Date() }
    })
    .sort({ date: 1 })
    .limit(5);

    // Calculate attendance percentage (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentAttendanceStats = await Attendance.find({ 
      student: studentId,
      date: { $gte: thirtyDaysAgo }
    });
    
    const totalRecentClasses = recentAttendanceStats.length;
    const presentRecentClasses = recentAttendanceStats.filter(record => 
      record.status === 'present' || record.status === 'late'
    ).length;
    const recentAttendancePercentage = totalRecentClasses > 0 ? 
      ((presentRecentClasses / totalRecentClasses) * 100).toFixed(2) : 0;

    res.json({
      recentAttendance,
      recentMarks,
      upcomingEvents,
      attendancePercentage: recentAttendancePercentage,
      totalClasses: totalRecentClasses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;