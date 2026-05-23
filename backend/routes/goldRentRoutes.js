const express = require('express');
const router = express.Router();
const GoldRent = require('../models/GoldRent');
const { protect, adminOnly } = require('../middleware/auth');

// @desc    Create new gold rent request
// @route   POST /api/gold-rent
// @access  Public
router.post('/', async (req, res) => {
    try {
        const request = await GoldRent.create(req.body);
        res.status(201).json({ success: true, data: request });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @desc    Get all gold rent requests (Admin only)
// @route   GET /api/gold-rent
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const requests = await GoldRent.find().sort('-createdAt');
        res.json({ success: true, data: requests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
