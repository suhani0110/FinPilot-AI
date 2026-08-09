const express = require('express');
const authenticateUser = require('../middleware/authMiddleware');
const {
  getFinancialInsights,
  chatWithAI,
} = require('../controllers/aiController');

const router = express.Router();

router.get('/insights', authenticateUser, getFinancialInsights);
router.post('/chat', authenticateUser, chatWithAI);

module.exports = router;
