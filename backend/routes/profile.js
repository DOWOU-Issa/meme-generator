// backend/routes/profile.js
const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/me', protect, profileController.getMyProfile);
router.put('/me', protect, profileController.updateProfile);
router.post('/me/avatar', protect, upload.single('avatar'), profileController.updateAvatar);
router.delete('/me/avatar', protect, profileController.deleteAvatar);

module.exports = router;