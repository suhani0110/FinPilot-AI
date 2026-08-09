const express = require('express');
const authenticateUser = require('../middleware/authMiddleware');
const {
  getDashboardSummary,
  getMonthlyAnalytics,
  getCategoryAnalytics,
} = require('../controllers/dashboardController');

const router = express.Router();

router.get('/summary', authenticateUser, getDashboardSummary);
router.get('/monthly', authenticateUser, getMonthlyAnalytics);
router.get('/categories', authenticateUser, getCategoryAnalytics);

module.exports = router;
