// backend/routes/users.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

// Routes protégées (admin seulement)
router.get('/', protect, admin, userController.getAllUsers);
router.delete('/:id', protect, admin, userController.deleteUser);

// Routes publiques / semi-publiques
router.get('/:id', protect, userController.getUserById);
router.put('/:id', protect, userController.updateUser);

module.exports = router;