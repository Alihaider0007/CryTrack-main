// ============================================
// parentBackend/src/server.js
// UPDATED - Add notification routes
// ============================================

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const connectDB = require('./src/config/database');

dotenv.config();
connectDB();

const app = express();

const uploadDir = path.join(__dirname, '../uploads/audio');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created uploads/audio directory');
}

app.use(cors());
// Increased limit to 50mb to handle base64-encoded audio recordings
// Default is 100kb which caused: PayloadTooLargeError: request entity too large
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path} from ${req.ip}`);
  next();
});

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/babies', require('./src/routes/babyRoutes'));
app.use('/api/cry', require('./src/routes/cryRoutes'));
app.use('/api/tutorials', require('./src/routes/tutorialRoutes'));
app.use('/api/routines', require('./src/routes/routineRoutes'));
app.use('/api/notifications', require('./src/routes/notificationRoutes'));
app.use('/api/chatbot', require('./src/routes/chatbotRoutes')); // Baby Health Chatbot

app.get('/', (req, res) => {
  res.json({ message: 'CryTrack Parent API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Server Error'
  });
});

const PORT = process.env.PORT || 5002;

// Fixed console.log statement  For running on the emulator
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Parent Backend running on port ${PORT}`);
});

//For running on the 
// app.listen(3000, '0.0.0.0', () => {
//   console.log(`Parent Backend running on port 3000`);
// });
