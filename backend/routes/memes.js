// backend/routes/memes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const memeController = require('../controllers/memeController');
const { protect } = require('../middleware/authMiddleware');

// Configuration multer pour l'upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées (jpeg, jpg, png, gif, webp)'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// Routes publiques (sans authentification)
router.get('/memes', memeController.getMemes);

// Routes protégées (nécessitent authentification)
router.post('/memes', protect, upload.single('image'), memeController.createMeme);
router.get('/memes/my', protect, memeController.getMyMemes);
router.delete('/memes/:id', protect, memeController.deleteMeme);
router.post('/memes/:id/like', protect, memeController.likeMeme);
router.post('/memes/:id/comment', protect, memeController.addComment);
router.get('/memes/:id/views', memeController.incrementViews);

module.exports = router;