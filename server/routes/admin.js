const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Event = require('../models/Event');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);
router.use(authorize('admin'));

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Private (Admin only)
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await Teacher.find({ isActive: true }).select('-password');
    res.json(teachers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add new teacher
// @route   POST /api/admin/teachers
// @access  Private (Admin only)
router.post('/teachers', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('teacherId').notEmpty().withMessage('Teacher ID is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('class').notEmpty().withMessage('Class is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation errors', 
        errors: errors.array() 
      });
    }

    const { name, email, teacherId, password, phone, subject, class: teacherClass } = req.body;

    console.log(`Creating teacher: ${name} (${email}) - ${teacherId}`);

    // Check if teacher already exists
    const existingTeacher = await Teacher.findOne({ 
      $or: [{ email }, { teacherId }] 
    });

    if (existingTeacher) {
      return res.status(400).json({ message: 'Teacher with this email or ID already exists' });
    }

    const teacher = new Teacher({
      name,
      email,
      teacherId,
      password,
      phone,
      subject,
      class: teacherClass
    });

    await teacher.save();

    res.status(201).json({
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      teacherId: teacher.teacherId,
      phone: teacher.phone,
      subject: teacher.subject,
      class: teacher.class,
      role: teacher.role
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete teacher
// @route   DELETE /api/admin/teachers/:id
// @access  Private (Admin only)
router.delete('/teachers/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    // Soft delete - set isActive to false
    teacher.isActive = false;
    await teacher.save();

    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin only)
router.get('/students', async (req, res) => {
  try {
    const students = await Student.find({ isActive: true })
      .populate('teacher', 'name teacherId')
      .select('-password');
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add new student
// @route   POST /api/admin/students
// @access  Private (Admin only)
router.post('/students', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('rollNumber').notEmpty().withMessage('Roll number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('class').notEmpty().withMessage('Class is required'),
  body('section').notEmpty().withMessage('Section is required'),
  body('teacher').notEmpty().withMessage('Teacher assignment is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation errors', 
        errors: errors.array() 
      });
    }

    const { 
      name, email, rollNumber, password, phone, 
      class: studentClass, section, teacher: teacherId 
    } = req.body;

    console.log(`Creating student: ${name} (${email}) - Roll: ${rollNumber}`);

    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      $or: [{ email }, { rollNumber }] 
    });

    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email or roll number already exists' });
    }

    // Verify teacher exists
    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(400).json({ message: 'Invalid teacher assignment' });
    }

    const student = new Student({
      name,
      email,
      rollNumber,
      password,
      phone,
      class: studentClass,
      section,
      teacher: teacherId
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
      teacher: teacher.name,
      role: student.role
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete student
// @route   DELETE /api/admin/students/:id
// @access  Private (Admin only)
router.delete('/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Remove student from teacher's students array
    await Teacher.findByIdAndUpdate(
      student.teacher,
      { $pull: { students: student._id } }
    );

    // Soft delete - set isActive to false
    student.isActive = false;
    await student.save();

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Assign student to teacher
// @route   PUT /api/admin/assign-student
// @access  Private (Admin only)
router.put('/assign-student', [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('teacherId').notEmpty().withMessage('Teacher ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studentId, teacherId } = req.body;

    const student = await Student.findById(studentId);
    const teacher = await Teacher.findById(teacherId);

    if (!student || !teacher) {
      return res.status(404).json({ message: 'Student or teacher not found' });
    }

    // Remove student from current teacher
    if (student.teacher) {
      await Teacher.findByIdAndUpdate(
        student.teacher,
        { $pull: { students: studentId } }
      );
    }

    // Assign to new teacher
    student.teacher = teacherId;
    await student.save();

    // Add to new teacher's students array
    if (!teacher.students.includes(studentId)) {
      teacher.students.push(studentId);
      await teacher.save();
    }

    res.json({ message: 'Student assigned successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add event/holiday
// @route   POST /api/admin/events
// @access  Private (Admin only)
router.post('/events', [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('type').isIn(['event', 'holiday', 'exam', 'meeting']).withMessage('Valid type is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, date, type } = req.body;

    const event = new Event({
      title,
      description,
      date,
      type,
      createdBy: req.user._id
    });

    await event.save();

    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all events
// @route   GET /api/admin/events
// @access  Private (Admin only)
router.get('/events', async (req, res) => {
  try {
    const events = await Event.find({ isActive: true })
      .populate('createdBy', 'username')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;