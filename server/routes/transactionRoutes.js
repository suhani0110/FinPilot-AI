const express = require('express');
const authenticateUser = require('../middleware/authMiddleware');
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');

const router = express.Router();

router.post('/', authenticateUser, createTransaction);
router.get('/', authenticateUser, getTransactions);
router.get('/:id', authenticateUser, getTransactionById);
router.put('/:id', authenticateUser, updateTransaction);
router.delete('/:id', authenticateUser, deleteTransaction);

module.exports = router;
