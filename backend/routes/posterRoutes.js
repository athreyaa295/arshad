const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getTodayPosters,
  getAllPosters,
  uploadPosters,
  deletePoster,
  togglePoster,
  triggerGeneration,
  deployPosters,
} = require('../controllers/posterController');

// ── Multer config for poster uploads ──
const uploadDir = path.join(__dirname, '..', 'public', 'uploads', 'posters');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `manual_${Date.now()}_${Math.round(Math.random() * 1e4)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, WebP, GIF) are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 2 }, // 5MB per file, max 2 files
});

// ── Public routes ──
// @route   GET /api/posters/today
router.get('/today', getTodayPosters);

// @route   GET /api/posters/all
router.get('/all', getAllPosters);

// @route   POST /api/posters/upload
router.post('/upload', upload.array('images', 2), uploadPosters);

// @route   DELETE /api/posters/:id
router.delete('/:id', deletePoster);

// @route   PUT /api/posters/:id/toggle
router.put('/:id/toggle', togglePoster);

// @route   POST /api/posters/generate
router.post('/generate', triggerGeneration);

// @route   POST /api/posters/deploy
router.post('/deploy', deployPosters);

module.exports = router;
