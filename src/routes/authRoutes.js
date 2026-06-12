// ============================================
// parentBackend/src/routes/authRoutes.js
// UPDATED WITH NEW ROUTES
// ============================================

const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  sendVerificationOTP,
  verifyEmailOTP
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/send-verification-otp', sendVerificationOTP);
router.post('/verify-otp', verifyEmailOTP);
router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
