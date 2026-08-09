const Transaction = require('../models/Transaction');

async function createTransaction(req, res) {
  try {
    const { title, amount, type, category, date, notes } = req.body;
    const userId = req.user?.id;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required',
      });
    }

    if (amount === undefined || amount === null || amount === '') {
      return res.status(400).json({
        success: false,
        message: 'Amount is required',
      });
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0',
      });
    }

    if (!type || !['income', 'expense'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either income or expense',
      });
    }

    if (!category || !String(category).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category is required',
      });
    }

    const transaction = new Transaction({
      user: userId,
      title: String(title).trim(),
      amount: parsedAmount,
      type,
      category: String(category).trim(),
      date: date ? new Date(date) : undefined,
      notes: notes ? String(notes).trim() : '',
    });

    const createdTransaction = await transaction.save();

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      transaction: createdTransaction,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function getTransactions(req, res) {
  try {
    const userId = req.user?.id;

    const transactions = await Transaction.find({ user: userId })
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function getTransactionById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const transaction = await Transaction.findOne({ _id: id, user: userId }).lean();

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.status(200).json({
      success: true,
      transaction,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function updateTransaction(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { title, amount, type, category, date, notes } = req.body;

    const transaction = await Transaction.findOne({ _id: id, user: userId });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Title is required',
        });
      }
      transaction.title = String(title).trim();
    }

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0',
        });
      }
      transaction.amount = parsedAmount;
    }

    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Type must be either income or expense',
        });
      }
      transaction.type = type;
    }

    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category is required',
        });
      }
      transaction.category = String(category).trim();
    }

    if (date !== undefined) {
      transaction.date = new Date(date);
    }

    if (notes !== undefined) {
      transaction.notes = String(notes).trim();
    }

    const updatedTransaction = await transaction.save();

    return res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      transaction: updatedTransaction,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function deleteTransaction(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const transaction = await Transaction.findOne({ _id: id, user: userId });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    await transaction.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  addTransaction: createTransaction,
  getAllTransactions: getTransactions,
};
