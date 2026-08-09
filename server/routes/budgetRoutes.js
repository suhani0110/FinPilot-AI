const express = require('express');
const authenticateUser = require('../middleware/authMiddleware');
const {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
} = require('../controllers/budgetController');

const router = express.Router();

router.post('/', authenticateUser, createBudget);
router.get('/', authenticateUser, getBudgets);
router.get('/:id', authenticateUser, getBudgetById);
router.put('/:id', authenticateUser, updateBudget);
router.delete('/:id', authenticateUser, deleteBudget);

module.exports = router;
