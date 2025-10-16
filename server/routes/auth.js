const express = require('express');
const { body, validationResult } = require('express-validator');
const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const generateToken = require('../utils/generateToken');

const router = express.Router();

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('role').isIn(['admin', 'teacher', 'student']).withMessage('Valid role is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password, role } = req.body;

    let user;
    let Model;

    // Determine which model to use based on role
    switch (role) {
      case 'admin':
        Model = Admin;
        break;
      case 'teacher':
        Model = Teacher;
        user = await Model.findOne({ teacherId: username });
        break;
      case 'student':
        Model = Student;
        user = await Model.findOne({ rollNumber: username });
        break;
      default:
        return res.status(400).json({ message: 'Invalid role' });
    }

    // For admin, find by username
    if (role === 'admin') {
      user = await Model.findOne({ username });
    }

    // Check if user exists
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if user is active (for teachers and students)
    if (role !== 'admin' && !user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    // Check password
    if (await user.matchPassword(password)) {
      res.json({
        _id: user._id,
        name: user.name || user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
        ...(role === 'teacher' && { teacherId: user.teacherId, class: user.class, subject: user.subject }),
        ...(role === 'student' && { rollNumber: user.rollNumber, class: user.class, section: user.section })
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
router.get('/profile', require('../middleware/auth').auth, async (req, res) => {
  try {
    const user = req.user;
    res.json({
      _id: user._id,
      name: user.name || user.username,
      email: user.email,
      role: user.role,
      ...(user.role === 'teacher' && { 
        teacherId: user.teacherId, 
        class: user.class, 
        subject: user.subject 
      }),
      ...(user.role === 'student' && { 
        rollNumber: user.rollNumber, 
        class: user.class, 
        section: user.section,
        parentEmail: user.parentEmail 
      })
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;