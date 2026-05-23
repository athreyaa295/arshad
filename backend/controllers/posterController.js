const Poster = require('../models/Poster');
const path = require('path');
const fs = require('fs');

// @desc    Get today's DEPLOYED posters (based on odd/even day)
// @route   GET /api/posters/today
// @access  Public
const getTodayPosters = async (req, res, next) => {
  try {
    const today = new Date().getDate();
    const dayType = today % 2 === 0 ? 'even' : 'odd';

    // Only show posters that are deployed (isActive: true)
    const posters = await Poster.find({ isActive: true })
      .sort('-createdAt')
      .limit(10);

    res.json({
      success: true,
      dayType,
      date: today,
      categories: dayType === 'odd' ? ['sports', 'electronics'] : ['sunglasses', 'toys'],
      posters,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posters (admin) — includes non-deployed ones
// @route   GET /api/posters/all
// @access  Admin
const getAllPosters = async (req, res, next) => {
  try {
    const posters = await Poster.find().sort('-createdAt');
    res.json({ success: true, posters });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin upload poster images (max 2)
// @route   POST /api/posters/upload
// @access  Admin
const uploadPosters = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded.' });
    }

    if (req.files.length > 2) {
      req.files.forEach(f => fs.unlinkSync(f.path));
      return res.status(400).json({ success: false, message: 'Maximum 2 images allowed per upload.' });
    }

    const { category } = req.body;
    if (!category) {
      req.files.forEach(f => fs.unlinkSync(f.path));
      return res.status(400).json({ success: false, message: 'Category is required.' });
    }

    const validCategories = ['sports', 'electronics', 'sunglasses', 'toys'];
    if (!validCategories.includes(category.toLowerCase())) {
      req.files.forEach(f => fs.unlinkSync(f.path));
      return res.status(400).json({ success: false, message: 'Invalid category. Must be: sports, electronics, sunglasses, or toys.' });
    }

    const today = new Date().getDate();
    const dayType = today % 2 === 0 ? 'even' : 'odd';

    const posters = [];
    for (const file of req.files) {
      const imageUrl = `/uploads/posters/${file.filename}`;
      const poster = await Poster.create({
        title: `${category} Poster - Admin Upload`,
        category: category.toLowerCase(),
        imageUrl,
        dayType,
        generationType: 'manual',
        isActive: false, // NOT deployed yet — admin needs to click Deploy
        generatedDate: new Date(),
      });
      posters.push(poster);
    }

    res.status(201).json({
      success: true,
      message: `${posters.length} poster(s) uploaded. Click Deploy to push them live.`,
      posters,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a poster
// @route   DELETE /api/posters/:id
// @access  Admin
const deletePoster = async (req, res, next) => {
  try {
    const poster = await Poster.findByIdAndDelete(req.params.id);
    if (!poster) {
      return res.status(404).json({ success: false, message: 'Poster not found.' });
    }

    if (poster.imageUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', 'public', poster.imageUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ success: true, message: 'Poster deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle poster active status
// @route   PUT /api/posters/:id/toggle
// @access  Admin
const togglePoster = async (req, res, next) => {
  try {
    const poster = await Poster.findById(req.params.id);
    if (!poster) {
      return res.status(404).json({ success: false, message: 'Poster not found.' });
    }
    poster.isActive = !poster.isActive;
    await poster.save();
    res.json({ success: true, poster });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate AI posters (creates them as NOT deployed)
// @route   POST /api/posters/generate
// @access  Admin
const triggerGeneration = async (req, res, next) => {
  try {
    const { generateDailyPosters } = require('../services/posterGenerator');
    const results = await generateDailyPosters();
    res.json({
      success: true,
      message: `${results.length} AI poster(s) generated! Click Deploy to push them live.`,
      posters: results,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Deploy selected posters (make them live on the page)
// @route   POST /api/posters/deploy
// @access  Admin
const deployPosters = async (req, res, next) => {
  try {
    const { posterIds } = req.body;

    if (!posterIds || !Array.isArray(posterIds) || posterIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No poster IDs provided.' });
    }

    // Activate the selected posters
    const result = await Poster.updateMany(
      { _id: { $in: posterIds } },
      { isActive: true }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} poster(s) deployed live!`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodayPosters,
  getAllPosters,
  uploadPosters,
  deletePoster,
  togglePoster,
  triggerGeneration,
  deployPosters,
};
