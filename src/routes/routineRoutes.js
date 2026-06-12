
// ============================================
// parentBackend/src/routes/routineRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const {
  getRoutines,
  createRoutine,
  deleteRoutine
} = require('../controllers/routineController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/:babyId', getRoutines);
router.post('/', createRoutine);
router.delete('/:id', deleteRoutine);

module.exports = router;