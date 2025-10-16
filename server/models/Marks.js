const mongoose = require('mongoose');

const MarksSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  examType: {
    type: String,
    enum: ['quiz', 'assignment', 'midterm', 'final', 'project'],
    required: true
  },
  totalMarks: {
    type: Number,
    required: true
  },
  obtainedMarks: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number
  },
  grade: {
    type: String
  },
  class: {
    type: String,
    required: true
  },
  examDate: {
    type: Date,
    required: true
  },
  remarks: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Calculate percentage and grade before saving
MarksSchema.pre('save', function(next) {
  this.percentage = (this.obtainedMarks / this.totalMarks) * 100;
  
  // Calculate grade based on percentage
  if (this.percentage >= 90) {
    this.grade = 'A+';
  } else if (this.percentage >= 80) {
    this.grade = 'A';
  } else if (this.percentage >= 70) {
    this.grade = 'B';
  } else if (this.percentage >= 60) {
    this.grade = 'C';
  } else if (this.percentage >= 50) {
    this.grade = 'D';
  } else {
    this.grade = 'F';
  }
  
  next();
});

module.exports = mongoose.model('Marks', MarksSchema);