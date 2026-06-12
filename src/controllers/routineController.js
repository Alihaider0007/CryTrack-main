// ============================================
// parentBackend/src/controllers/routineController.js
// ============================================
const Routine = require('../models/Routine');
const Baby = require('../models/Baby');

// @desc    Get all routines for a baby
// @route   GET /api/routines/:babyId
// @access  Private
exports.getRoutines = async (req, res) => {
  try {
    const baby = await Baby.findById(req.params.babyId);
    
    if (!baby || baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }

    const routines = await Routine.find({ baby_id: req.params.babyId })
      .sort({ start_time: 1 });

    res.status(200).json({
      success: true,
      count: routines.length,
      routines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new routine
// @route   POST /api/routines
// @access  Private
exports.createRoutine = async (req, res) => {
  try {
    const { baby_id, routine_type, start_time, frequency } = req.body;

    if (!baby_id || !routine_type || !start_time || !frequency) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const baby = await Baby.findById(baby_id);
    if (!baby || baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add routines for this baby'
      });
    }

    const routine = await Routine.create({
      baby_id,
      routine_type,
      start_time,
      frequency
    });

    res.status(201).json({
      success: true,
      routine
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete routine
// @route   DELETE /api/routines/:id
// @access  Private
exports.deleteRoutine = async (req, res) => {
  try {
    const routine = await Routine.findById(req.params.id);

    if (!routine) {
      return res.status(404).json({
        success: false,
        message: 'Routine not found'
      });
    }

    const baby = await Baby.findById(routine.baby_id);
    if (!baby || baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this routine'
      });
    }

    await Routine.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Routine deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
