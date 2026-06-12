
// ============================================
// parentBackend/src/routes/babyRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const {
  getAllBabies,
  getBaby,
  createBaby,
  updateBaby,
  deleteBaby
} = require('../controllers/babyController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getAllBabies)
  .post(createBaby);

router.route('/:id')
  .get(getBaby)
  .put(updateBaby)
  .delete(deleteBaby);

module.exports = router;