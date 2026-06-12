
// ============================================
// parentBackend/src/controllers/tutorialController.js
// ============================================
const Tutorial = require('../models/Tutorial');

// @desc    Get all tutorials
// @route   GET /api/tutorials
// @access  Private
exports.getAllTutorials = async (req, res) => {
  try {
    const tutorials = await Tutorial.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tutorials.length,
      tutorials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get tutorials by category
// @route   GET /api/tutorials/category/:category
// @access  Private
exports.getTutorialsByCategory = async (req, res) => {
  try {
    const tutorials = await Tutorial.find({ 
      category: req.params.category 
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tutorials.length,
      tutorials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};