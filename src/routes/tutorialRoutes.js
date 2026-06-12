
// ============================================
// parentBackend/src/routes/tutorialRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { 
  getAllTutorials, 
  getTutorialsByCategory 
} = require('../controllers/tutorialController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getAllTutorials);
router.get('/category/:category', getTutorialsByCategory);

module.exports = router;
