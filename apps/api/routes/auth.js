const express = require('express');
const { register, login } = require('../controllers/authController');
const { getProfile, updateProfile } = require('../controllers/profileController');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

router.get('/me', authenticateToken, getProfile);
router.patch('/me', authenticateToken, express.json({ limit: '3mb' }), updateProfile);

router.use(express.json());
router.post('/register', register);
router.post('/login', login);

module.exports = router;
