// ============================================
// parentBackend/src/controllers/authController.js
// UPDATED WITH FORGOT/RESET PASSWORD
// ============================================

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// Configure Email Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Verify transporter configuration on startup
transporter.verify(function (error, success) {
  if (error) {
    console.error('❌ Email transporter verification failed:', error);
  } else {
    console.log('✅ Email server is ready to send messages');
  }
});

// @desc    Send Email Verification OTP
// @route   POST /api/auth/send-verification-otp
// @access  Public
exports.sendVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;
    console.log('📧 OTP Request received for email:', email);

    if (!email) {
      console.log('❌ No email provided');
      return res.status(400).json({
        success: false,
        message: 'Please provide email'
      });
    }

    // Check if user already exists with verified email
    console.log('🔍 Checking if user exists...');
    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.isEmailVerified) {
      console.log('❌ User already exists with verified email');
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please login instead.'
      });
    }

    if (existingUser) {
      console.log('⚠️ User exists but not verified, will resend OTP');
    } else {
      console.log('✅ New email, creating temporary user');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('🔢 Generated OTP:', otp);

    // Hash OTP
    const hashedOTP = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    // Create temporary user or update existing OTP
    let tempUser = existingUser;
    if (!tempUser) {
      console.log('💾 Creating new temporary user...');
      tempUser = await User.create({
        name: 'temp',
        email,
        password: 'temp123456',
        emailVerificationOTP: hashedOTP,
        emailVerificationExpire: Date.now() + 10 * 60 * 1000,
        isEmailVerified: false
      });
      console.log('✅ Temporary user created');
    } else {
      console.log('💾 Updating existing user OTP...');
      tempUser.emailVerificationOTP = hashedOTP;
      tempUser.emailVerificationExpire = Date.now() + 10 * 60 * 1000;
      await tempUser.save();
      console.log('✅ User OTP updated');
    }

    // Email message
    const message = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
          <h1 style="color: #f5a962; text-align: center;">CryTrack Email Verification</h1>
          <p style="font-size: 16px;">Welcome to CryTrack! Please verify your email address.</p>
          
          <p style="font-size: 16px;">Your Verification Code is:</p>
          <h2 style="background: #f5a962; color: white; padding: 15px; text-align: center; border-radius: 5px; letter-spacing: 8px;">${otp}</h2>
          
          <p style="margin-top: 20px; font-size: 14px; color: #777;">This code will expire in 10 minutes.</p>
          <p style="font-size: 14px; color: #777;">If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `;

    try {
      console.log('📤 Attempting to send email to:', email);
      console.log('📤 Using email account:', process.env.EMAIL_USER);

      await transporter.sendMail({
        from: `CryTrack <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Email Verification Code - CryTrack',
        html: message
      });

      console.log('✅ Email sent successfully!');
      res.status(200).json({
        success: true,
        message: 'Verification code sent to email'
      });
    } catch (error) {
      console.error('❌ Email send error:', error.message);
      console.error('❌ Full error:', error);

      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      });
    }
  } catch (error) {
    console.error('❌ Server error:', error.message);
    console.error('❌ Full error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP. Please try again.'
    });
  }
};

// @desc    Verify Email OTP and Complete Signup
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp, name, password } = req.body;

    if (!email || !otp || !name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Hash the provided OTP
    const hashedOTP = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    // Find user with valid OTP
    const user = await User.findOne({
      email,
      emailVerificationOTP: hashedOTP,
      emailVerificationExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Update user with actual details
    user.name = name;
    user.password = password;
    user.isEmailVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationExpire = undefined;

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Email verified successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    User Signup
// @route   POST /api/auth/signup
// @access  Public
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const user = await User.create({
      name,
      email,
      password
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    User Login
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Profile API removed - not needed

// @desc    Forgot Password - Send reset link
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email'
      });
    }

    // Generate reset token (Simple 6-digit OTP)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash token and save to user
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save();

    // Create reset URL (web link that redirects to app)
    // Note: In production, deep link scheme might be better suitable for mobile apps
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    // Email message
    const message = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h1 style="color: #f5a962;">Password Reset Request</h1>
        <p>You requested a password reset for your CryTrack account.</p>
        
        <p style="font-size: 16px;">Your Reset Code is:</p>
        <h2 style="background: #eee; padding: 10px; display: inline-block; border-radius: 5px; letter-spacing: 5px;">${resetToken}</h2>
        
        <p>You can enter this code manually in the app, or click the link below:</p>
        
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #f5a962; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">Reset Password</a>
        
        <p style="margin-top: 20px; font-size: 12px; color: #777;">This code/link will expire in 10 minutes.</p>
        <p style="font-size: 12px; color: #777;">If you didn't request this, please ignore this email.</p>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `CryTrack <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Password Reset Code',
        html: message
      });

      res.status(200).json({
        success: true,
        message: 'Password reset code sent to email'
      });
    } catch (error) {
      console.error('Email send error:', error);

      // Clear reset token if email fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide token and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Hash token to match with database
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Set new password
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};