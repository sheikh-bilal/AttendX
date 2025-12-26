# Face Detection Attendance System

A full-stack face recognition attendance tracking application built with Next.js, Node.js, Express, MongoDB, and @vladmandic/face-api.

## Features

- **Face Recognition**: Real-time face detection and recognition with native TensorFlow performance
- **Auto Check In/Out**: Automatically detects check-in or check-out based on daily status
- **Live Camera Feed**: Auto-starting camera with face positioning guide
- **Admin Dashboard**: View attendance statistics and records
- **Employee Registration**: Register new employees with face photos
- **Attendance Export**: Export attendance data as CSV
- **Responsive Design**: Mobile-friendly interface with dark mode
- **Sound Effects**: Audio feedback on successful/failed attempts
- **Real-time Clock**: Digital clock showing current time
- **Daily Limits**: One check-in and one check-out per employee per day
- **Duration Tracking**: Shows check-in time and total duration for check-outs

## Tech Stack

### Frontend
- Next.js 15 (JavaScript)
- React 19
- Tailwind CSS 4
- face-api.js (client-side face detection)

### Backend
- Node.js with Express
- MongoDB (Mongoose)
- @vladmandic/face-api (server-side face recognition)
- @tensorflow/tfjs-node (native TensorFlow bindings for performance)
- Multer (file uploads)
- Sharp (image processing)

## Project Structure

```
FaceAttendance/
├── frontend/                 # Next.js frontend application
│   ├── app/
│   │   ├── page.js          # Main camera/attendance page
│   │   ├── layout.js        # Root layout
│   │   ├── globals.css      # Global styles
│   │   ├── admin/           # Admin dashboard page
│   │   └── register/        # Employee registration page
│   ├── components/          # React components
│   │   ├── Header.js        # Header with logo and clock
│   │   ├── CameraFeed.js    # Live camera component (card style)
│   │   ├── ResultModal.js   # Success/failure modal
│   │   └── RegisterCamera.js# Camera for registration
│   ├── lib/
│   │   └── api.js           # API client functions
│   └── .env.local           # Environment variables
│
├── backend/                 # Express backend server
│   ├── server.js            # Main server file
│   ├── config/
│   │   └── db.js            # MongoDB connection
│   ├── models/              # Mongoose models
│   │   ├── Employee.js      # Employee schema
│   │   └── Attendance.js    # Attendance schema
│   ├── routes/              # API routes
│   │   ├── attendance.js    # Attendance endpoints
│   │   ├── employees.js     # Employee management
│   │   └── admin.js         # Admin endpoints
│   ├── services/
│   │   └── faceService.js   # Face recognition logic
│   ├── face-api-models/     # Face detection models
│   ├── faces/               # Stored face images
│   ├── uploads/             # Captured images (gitignored)
│   └── .env                 # Environment variables
│
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn
- Python 3.x (required for building TensorFlow native bindings)
- C++ build tools (for native module compilation)

### Installing Build Tools

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y build-essential python3
```

**macOS:**
```bash
xcode-select --install
```

**Windows:**
Install Windows Build Tools: `npm install --global windows-build-tools`

## Installation

### 1. Clone and Navigate

```bash
cd /home/bilalahmed/Documents/Projects/FaceAttendance
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

This will install:
- `@vladmandic/face-api` - Maintained face-api fork with native TensorFlow support
- `@tensorflow/tfjs-node` - Native C++ bindings for fast face detection

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Download Face-API Models

Download the face-api models from:

[https://github.com/vladmandic/face-api/tree/master/model](https://github.com/vladmandic/face-api/tree/master/model)

Required models:
- `ssd_mobilenetv1_model-weights_manifest.json`
- `ssd_mobilenetv1_model-shard1`
- `face_landmark_68_model-weights_manifest.json`
- `face_landmark_68_model-shard1`
- `face_landmark_68_model-shard2`
- `face_recognition_model-weights_manifest.json`
- `face_recognition_model-shard1`
- `face_recognition_model-shard2`

Place these files in:
```
backend/face-api-models/
```

### 5. Setup MongoDB

Make sure MongoDB is running locally or update the connection string in `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/face-attendance
```

For MongoDB Atlas, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/face-attendance
```

## Configuration

### Backend Environment Variables (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/face-attendance
NODE_ENV=development
```

### Frontend Environment Variables (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Running the Application

### Start MongoDB

```bash
# For local MongoDB
sudo systemctl start mongod
# Or on macOS
brew services start mongodb-community
```

### Start Backend Server

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

You should see:
```
Server running on port 5000
MongoDB Connected: localhost
Loading face-api models...
Face-api models loaded successfully
```

### Start Frontend (New Terminal)

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

### Taking Attendance

1. Open `http://localhost:3000`
2. Allow camera permissions when prompted
3. Position your face within the rectangular frame
4. Click the SCAN button
5. System automatically detects check-in or check-out:
   - First scan of the day = Check-in
   - Second scan of the day = Check-out
6. See result with name, employee ID, and duration (for check-out)

**Note:** Each employee can only check-in and check-out once per day.

### Registering Employees

1. Go to `http://localhost:3000/register`
2. Fill in employee details:
   - Employee ID (required)
   - Full Name (required)
   - Email (optional)
   - Department (optional)
   - Position (optional)
   - Phone (optional)
3. Capture a clear photo of the employee's face
4. Click "Register Employee"

### Viewing Dashboard

1. Go to `http://localhost:3000/admin`
2. View today's attendance statistics
3. See all employees who checked in/out with times
4. Export attendance as CSV (shows check-in and check-out times)

## API Endpoints

### Attendance

- `POST /api/attendance/record` - Record attendance (auto-detects check-in/check-out)
- `GET /api/attendance/records` - Get all attendance records
- `GET /api/attendance/today` - Get today's attendance
- `GET /api/attendance/employee/:employeeId` - Get employee attendance

### Employees

- `POST /api/employees/register` - Register new employee
- `GET /api/employees` - Get all employees
- `GET /api/employees/:employeeId` - Get employee by ID
- `PUT /api/employees/:employeeId` - Update employee
- `DELETE /api/employees/:employeeId` - Deactivate employee
- `PUT /api/employees/:employeeId/face` - Update employee face

### Admin

- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/attendance` - Get attendance by date range
- `GET /api/admin/attendance/export` - Export attendance as CSV
- `GET /api/admin/stats` - Get system statistics

## Performance

The backend uses `@tensorflow/tfjs-node` with native C++ bindings for optimal performance:

- **Native TensorFlow**: Uses C++ bindings instead of pure JavaScript
- **Fast Detection**: Face recognition is significantly faster than CPU-only implementations
- **No Warnings**: Unlike the original face-api.js, this version runs without performance warnings

## Troubleshooting

### Camera Not Working

- Check browser permissions for camera access
- Ensure no other application is using the camera
- Try using HTTPS or localhost (camera requires secure context)

### Face Recognition Not Working

- Ensure face-api.js models are downloaded in `backend/face-api-models/`
- Check that images are being captured properly
- Verify MongoDB is running: `sudo systemctl status mongod`
- Check backend logs for errors

### TensorFlow Native Binding Issues

If you see build errors when installing `@tensorflow/tfjs-node`:

1. Install Python 3.x and C++ build tools (see Prerequisites)
2. Clean npm cache: `npm cache clean --force`
3. Reinstall dependencies: `rm -rf node_modules package-lock.json && npm install`

### MongoDB Connection Issues

- Verify MongoDB is running: `sudo systemctl status mongod`
- Check connection string in `backend/.env`
- Ensure MongoDB is listening on the correct port

## Production Deployment

### Backend

1. Set `NODE_ENV=production` in `.env`
2. Use a production MongoDB instance
3. Deploy to a hosting service (Railway, Render, AWS, etc.)

### Frontend

1. Update `NEXT_PUBLIC_API_URL` to production backend URL
2. Build: `npm run build`
3. Deploy to Vercel, Netlify, or similar

## License

MIT

## Support

For issues and questions, please check the troubleshooting section or create an issue in the repository.
