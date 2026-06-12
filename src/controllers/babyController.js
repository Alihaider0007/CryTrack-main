
// ============================================
// parentBackend/src/controllers/babyController.js
// ============================================
const Baby = require('../models/Baby');

// @desc    Get all babies for logged-in user
// @route   GET /api/babies
// @access  Private
exports.getAllBabies = async (req, res) => {
  try {
    const babies = await Baby.find({ user_id: req.user.id });

    res.status(200).json({
      success: true,
      count: babies.length,
      babies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single baby
// @route   GET /api/babies/:id
// @access  Private
exports.getBaby = async (req, res) => {
  try {
    const baby = await Baby.findById(req.params.id);

    if (!baby) {
      return res.status(404).json({
        success: false,
        message: 'Baby not found'
      });
    }

    // Check if baby belongs to user
    if (baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this baby'
      });
    }

    res.status(200).json({
      success: true,
      baby
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new baby
// @route   POST /api/babies
// @access  Private
exports.createBaby = async (req, res) => {
  try {
    const { name, dob, gender } = req.body;

    // Validate input
    if (!name || !dob || !gender) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const baby = await Baby.create({
      user_id: req.user.id,
      name,
      dob,
      gender
    });

    res.status(201).json({
      success: true,
      baby
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update baby
// @route   PUT /api/babies/:id
// @access  Private
exports.updateBaby = async (req, res) => {
  try {
    let baby = await Baby.findById(req.params.id);

    if (!baby) {
      return res.status(404).json({
        success: false,
        message: 'Baby not found'
      });
    }

    // Check if baby belongs to user
    if (baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this baby'
      });
    }

    baby = await Baby.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      baby
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete baby
// @route   DELETE /api/babies/:id
// @access  Private
exports.deleteBaby = async (req, res) => {
  try {
    const baby = await Baby.findById(req.params.id);

    if (!baby) {
      return res.status(404).json({
        success: false,
        message: 'Baby not found'
      });
    }

    // Check if baby belongs to user
    if (baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this baby'
      });
    }

    await Baby.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Baby deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};




