// ============================================
// parentBackend/src/controllers/cryController.js
// UPDATED VERSION - Handles both upload and recording
// ============================================

const CryRecord = require('../models/CryRecord');
const Baby = require('../models/Baby');
const fs = require('fs');
const path = require('path');

// @desc    Upload and analyze cry recording (File Upload)
// @route   POST /api/cry/analyze
// @access  Private
exports.analyzeCry = async (req, res) => {
  try {
    const { baby_id } = req.body;

    if (!baby_id) {
      return res.status(400).json({
        success: false,
        message: 'Please provide baby ID'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an audio file'
      });
    }

    // Verify baby belongs to user
    const baby = await Baby.findById(baby_id);
    if (!baby || baby.user_id.toString() !== req.user.id) {
      // Delete uploaded file if baby doesn't belong to user
      fs.unlinkSync(req.file.path);
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add records for this baby'
      });
    }

    // TODO: Add your ML model integration here
    // For now, we'll use a mock classification
    const mockClassifications = ['hungry', 'tired', 'pain', 'discomfort', 'attention'];
    const classification_result = mockClassifications[Math.floor(Math.random() * mockClassifications.length)];
    const confidence_score = Math.floor(Math.random() * 30) + 70; // Random score between 70-100

    const cryRecord = await CryRecord.create({
      baby_id,
      audio_file_path: req.file.path,
      classification_result,
      confidence_score
    });

    res.status(201).json({
      success: true,
      cryRecord
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Failed to delete file:', err);
      }
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Record and analyze cry (Real-time Recording from Mobile)
// @route   POST /api/cry/record
// @access  Private
// NEW ENDPOINT FOR MOBILE RECORDING
exports.recordCry = async (req, res) => {
  try {
    const { baby_id, audio_base64, duration } = req.body;

    // Validate input
    if (!baby_id) {
      return res.status(400).json({
        success: false,
        message: 'Please provide baby ID'
      });
    }

    if (!audio_base64) {
      return res.status(400).json({
        success: false,
        message: 'Please provide audio data'
      });
    }

    // Verify baby belongs to user
    const baby = await Baby.findById(baby_id);
    if (!baby || baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add records for this baby'
      });
    }

    // Save base64 audio to file
    const audioBuffer = Buffer.from(audio_base64, 'base64');
    const fileName = `cry-${Date.now()}-${Math.round(Math.random() * 1E9)}.wav`;
    const filePath = path.join(__dirname, '../../uploads/audio', fileName);
    
    // Write file to disk
    fs.writeFileSync(filePath, audioBuffer);

    // TODO: Add your ML model integration here
    // For now, we'll use a mock classification based on duration
    let classification_result;
    let confidence_score;

    // Mock classification logic based on audio characteristics
    if (duration < 3) {
      classification_result = 'attention';
      confidence_score = Math.floor(Math.random() * 10) + 75;
    } else if (duration < 6) {
      classification_result = 'hungry';
      confidence_score = Math.floor(Math.random() * 15) + 80;
    } else if (duration < 8) {
      classification_result = 'tired';
      confidence_score = Math.floor(Math.random() * 10) + 85;
    } else {
      const types = ['pain', 'discomfort'];
      classification_result = types[Math.floor(Math.random() * types.length)];
      confidence_score = Math.floor(Math.random() * 15) + 70;
    }

    // Create cry record
    const cryRecord = await CryRecord.create({
      baby_id,
      audio_file_path: `uploads/audio/${fileName}`,
      classification_result,
      confidence_score
    });

    res.status(201).json({
      success: true,
      message: 'Cry recorded and analyzed successfully',
      cryRecord: {
        _id: cryRecord._id,
        baby_id: cryRecord.baby_id,
        classification_result: cryRecord.classification_result,
        confidence_score: cryRecord.confidence_score,
        timestamp: cryRecord.timestamp,
        duration: duration || 'unknown'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Get cry history for a baby
// @route   GET /api/cry/history/:babyId
// @access  Private
exports.getCryHistory = async (req, res) => {
  try {
    const baby = await Baby.findById(req.params.babyId);
    
    if (!baby || baby.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }

    const cryRecords = await CryRecord.find({ baby_id: req.params.babyId })
      .sort({ timestamp: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: cryRecords.length,
      records: cryRecords
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};