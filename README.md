# College Management System

A comprehensive College Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring role-based authentication and authorization.

## Features

### 🧑‍💼 Admin Role
- **⚠️ Security Note: Default credentials removed from login screen for security**
- Add and delete teachers and students
- Assign students to specific class teachers
- Create and manage events & holidays
- View system statistics
- Add events and holidays with dates
- View system-wide statistics

### 👨‍🏫 Teacher Role
- Add students to their classroom
- Create login credentials for students
- Access only their own class students
- Update attendance for class students
- Update marks for each subject
- Add parent email IDs for students

### 👩‍🎓 Student Role
- Login using assigned credentials
- View personal attendance records
- View personal marks and grades
- View upcoming events and holidays
- Access personal profile information

## Tech Stack

- **Frontend**: React.js, React Router, Axios, React Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Styling**: Custom CSS with responsive design

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Git

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd "College Management System/server"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment variables:
   - Copy `.env.example` to `.env` or create a new `.env` file
   - Update the following variables:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/college_management
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   ```

4. Seed the database with admin user:
   ```bash
   npm run seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Open a new terminal and navigate to the client directory:
   ```bash
   cd "College Management System/client"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:3000`

## Usage

### First Time Setup

1. Start both backend and frontend servers
2. Access the application at `http://localhost:3000`
3. Login as Admin using:
   - Username: `Admin`
   - Password: `Admin@321`
4. Add teachers and students through the admin panel
5. Assign students to teachers
6. Teachers can then login and manage their classes
7. Students can login and view their data

### User Roles & Permissions

#### Admin Dashboard
- **Teachers Management**: Add, view, and delete teachers
- **Students Management**: Add, view, and delete students
- **Assignment**: Assign students to specific teachers
- **Events**: Create and manage events, holidays, exams
- **Statistics**: View system-wide statistics

#### Teacher Dashboard
- **My Students**: View and manage assigned students
- **Attendance**: Mark daily attendance for students
- **Marks**: Add and update student marks for various exams
- **Parent Communication**: Add parent email addresses

#### Student Dashboard
- **Overview**: Personal dashboard with recent activity
- **Attendance**: View personal attendance records and statistics
- **Marks**: View personal marks, grades, and performance analytics
- **Profile**: View personal information and upcoming events

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Admin Routes
- `GET /api/admin/teachers` - Get all teachers
- `POST /api/admin/teachers` - Add new teacher
- `DELETE /api/admin/teachers/:id` - Delete teacher
- `GET /api/admin/students` - Get all students
- `POST /api/admin/students` - Add new student
- `DELETE /api/admin/students/:id` - Delete student
- `POST /api/admin/events` - Add event/holiday
- `GET /api/admin/events` - Get all events

### Teacher Routes
- `GET /api/teacher/students` - Get teacher's students
- `POST /api/teacher/students` - Add student to class
- `PUT /api/teacher/students/:id/parent-email` - Update parent email
- `POST /api/teacher/attendance` - Mark attendance
- `GET /api/teacher/attendance` - Get attendance records
- `POST /api/teacher/marks` - Add marks
- `GET /api/teacher/marks` - Get marks records

### Student Routes
- `GET /api/student/attendance` - Get personal attendance
- `GET /api/student/marks` - Get personal marks
- `GET /api/student/profile` - Get personal profile
- `GET /api/student/events` - Get upcoming events
- `GET /api/student/dashboard` - Get dashboard data

## Database Schema

### Models
- **Admin**: System administrator
- **Teacher**: Faculty members with class assignments
- **Student**: Students assigned to teachers
- **Attendance**: Daily attendance records
- **Marks**: Exam marks and grades
- **Event**: Events, holidays, and important dates

## Security Features

- JWT-based authentication
- Role-based authorization
- Password hashing with bcrypt
- Protected routes on both frontend and backend
- Input validation and sanitization
- CORS configuration

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue on the GitHub repository.

## Screenshots

### Login Page
- Clean and intuitive login interface
- Role-based login selection
- Default admin credentials displayed

### Admin Dashboard
- System statistics overview
- Teacher and student management
- Event and holiday management

### Teacher Dashboard
- Class student management
- Attendance marking interface
- Marks entry and management

### Student Dashboard
- Personal attendance overview
- Marks and grade tracking
- Upcoming events display

## Future Enhancements

- Email notifications for parents
- Bulk attendance marking
- Report generation (PDF)
- Mobile responsive design improvements
- Real-time notifications
- Academic calendar integration
- Grade analytics and insights