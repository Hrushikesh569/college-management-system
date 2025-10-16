const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);
router.use(authorize('teacher'));

// @desc    Get teacher's students
// @route   GET /api/teacher/students
// @access  Private (Teacher only)
router.get('/students', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user._id).populate('students', '-password');
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher.students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add student to teacher's class
// @route   POST /api/teacher/students
// @access  Private (Teacher only)
router.post('/students', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('rollNumber').notEmpty().withMessage('Roll number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('section').notEmpty().withMessage('Section is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const teacher = await Teacher.findById(req.user._id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const { name, email, rollNumber, password, phone, section } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      $or: [{ email }, { rollNumber }] 
    });

    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email or roll number already exists' });
    }

    const student = new Student({
      name,
      email,
      rollNumber,
      password,
      phone,
      class: teacher.class,
      section,
      teacher: teacher._id
    });

    await student.save();

    // Add student to teacher's students array
    teacher.students.push(student._id);
    await teacher.save();

    res.status(201).json({
      _id: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      phone: student.phone,
      class: student.class,
      section: student.section,
      role: student.role
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update student parent email
// @route   PUT /api/teacher/students/:id/parent-email
// @access  Private (Teacher only)
router.put('/students/:id/parent-email', [
  body('parentEmail').isEmail().withMessage('Valid parent email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if student belongs to this teacher
    if (!student.teacher.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    student.parentEmail = req.body.parentEmail;
    await student.save();

    res.json({ message: 'Parent email updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Mark attendance
// @route   POST /api/teacher/attendance
// @access  Private (Teacher only)
router.post('/attendance', [
  body('students').isArray().withMessage('Students array is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('subject').notEmpty().withMessage('Subject is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const teacher = await Teacher.findById(req.user._id);
    const { students, date, subject } = req.body;

    const attendanceRecords = [];

    for (const studentData of students) {
      const { studentId, status, remarks } = studentData;

      // Check if student belongs to this teacher
      const student = await Student.findById(studentId);
      if (!student || !student.teacher.equals(req.user._id)) {
        continue;
      }

      // Check if attendance already exists for this date
      const existingAttendance = await Attendance.findOne({
        student: studentId,
        date: new Date(date),
        subject
      });

      if (existingAttendance) {
        // Update existing attendance
        existingAttendance.status = status;
        existingAttendance.remarks = remarks || '';
        await existingAttendance.save();
        attendanceRecords.push(existingAttendance);
      } else {
        // Create new attendance record
        const attendance = new Attendance({
          student: studentId,
          teacher: req.user._id,
          date: new Date(date),
          status,
          subject,
          class: teacher.class,
          remarks: remarks || ''
        });

        await attendance.save();
        attendanceRecords.push(attendance);
      }
    }

    res.status(201).json({
      message: 'Attendance marked successfully',
      records: attendanceRecords.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get attendance for teacher's class
// @route   GET /api/teacher/attendance
// @access  Private (Teacher only)
router.get('/attendance', async (req, res) => {
  try {
    const { date, subject } = req.query;
    
    const query = { teacher: req.user._id };
    if (date) query.date = new Date(date);
    if (subject) query.subject = subject;

    const attendance = await Attendance.find(query)
      .populate('student', 'name rollNumber')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add/Update marks
// @route   POST /api/teacher/marks
// @access  Private (Teacher only)
router.post('/marks', [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('examType').isIn(['quiz', 'assignment', 'midterm', 'final', 'project']).withMessage('Valid exam type is required'),
  body('totalMarks').isNumeric().withMessage('Total marks must be numeric'),
  body('obtainedMarks').isNumeric().withMessage('Obtained marks must be numeric'),
  body('examDate').isISO8601().withMessage('Valid exam date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const teacher = await Teacher.findById(req.user._id);
    const { studentId, subject, examType, totalMarks, obtainedMarks, examDate, remarks } = req.body;

    // Check if student belongs to this teacher
    const student = await Student.findById(studentId);
    if (!student || !student.teacher.equals(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const marks = new Marks({
      student: studentId,
      teacher: req.user._id,
      subject,
      examType,
      totalMarks: Number(totalMarks),
      obtainedMarks: Number(obtainedMarks),
      class: teacher.class,
      examDate: new Date(examDate),
      remarks: remarks || ''
    });

    await marks.save();

    res.status(201).json({
      message: 'Marks added successfully',
      marks: {
        ...marks.toObject(),
        percentage: marks.percentage,
        grade: marks.grade
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get marks for teacher's students
// @route   GET /api/teacher/marks
// @access  Private (Teacher only)
router.get('/marks', async (req, res) => {
  try {
    const { studentId, subject, examType } = req.query;
    
    const query = { teacher: req.user._id };
    if (studentId) query.student = studentId;
    if (subject) query.subject = subject;
    if (examType) query.examType = examType;

    const marks = await Marks.find(query)
      .populate('student', 'name rollNumber')
      .sort({ examDate: -1 });

    res.json(marks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get events and holidays for teachers
// @route   GET /api/teacher/events
// @access  Private (Teacher only)
router.get('/events', async (req, res) => {
  try {
    const Event = require('../models/Event');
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

module.exports = router;