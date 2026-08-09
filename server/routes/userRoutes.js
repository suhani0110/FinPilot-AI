const express = require('express');
const authenticateUser = require('../middleware/authMiddleware');
const getUserProfile = require('../controllers/userController');

const router = express.Router();

router.get('/profile', authenticateUser, getUserProfile);

module.exports = router;
