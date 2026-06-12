// ============================================
// parentBackend/src/routes/cryRoutes.js
// UPDATED ROUTES
// ============================================
const express = require('express');
const router = express.Router();
const { 
  analyzeCry, 
  recordCry,
  getCryHistory
} = require('../controllers/cryController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

// File Upload endpoint (for testing)
router.post('/analyze', upload.single('audio'), analyzeCry);

// NEW: Recording endpoint (for mobile app)
router.post('/record', recordCry);

// Get cry history
router.get('/history/:babyId', getCryHistory);

module.exports = router;