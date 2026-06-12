// ============================================
// chatbotRoutes.js
// Routes for Baby Health Chatbot
// ============================================

const express = require('express');
const router = express.Router();
const { handleChatbot } = require('../controllers/chatbotController');

/**
 * @route   POST /api/chatbot
 * @desc    Handle chatbot message and return AI response
 * @access  Public (or add auth middleware if needed)
 */
router.post('/', handleChatbot);

module.exports = router;
