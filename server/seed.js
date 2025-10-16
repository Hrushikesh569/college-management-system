const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

// Load environment variables
dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'Admin' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }
    // Create admin user
    const admin = new Admin({
      username: 'Admin',
      password: 'Admin@321',
      email: 'admin@college.edu'
    });

    await admin.save();
    console.log('Admin user created successfully');
    console.log('Username: Admin');
    console.log('Password: *** (set in environment or default)');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};
createAdmin();