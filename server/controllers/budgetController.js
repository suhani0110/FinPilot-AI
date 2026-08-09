const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

async function createBudget(req, res) {
  try {
    const { category, amount, month } = req.body;
    const userId = req.user?.id;

    if (!category || !String(category).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category is required',
      });
    }

    if (amount === undefined || amount === null || amount === '') {
      return res.status(400).json({
        success: false,
        message: 'Amount is required',
      });
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than or equal to 0',
      });
    }

    if (!month || !String(month).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Month is required',
      });
    }

    const budget = new Budget({
      user: userId,
      category: String(category).trim(),
      amount: parsedAmount,
      month: String(month).trim(),
    });

    const createdBudget = await budget.save();

    return res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget: createdBudget,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function getBudgets(req, res) {
  try {
    const userId = req.user?.id;

    const budgets = await Budget.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    const transactions = await Transaction.find({
      user: userId,
      type: "expense",
    }).lean();

    const updatedBudgets = budgets.map((budget) => {

      let spent = 0;

      transactions.forEach((transaction) => {

        const transactionMonth = new Date(transaction.date)
          .toLocaleString("default", { month: "long" });

        if (
          transaction.category.toLowerCase().trim() ===
            budget.category.toLowerCase().trim() &&
          transactionMonth.toLowerCase() ===
            budget.month.toLowerCase()
        ) {
          spent += transaction.amount;
        }
      });

      return {
        ...budget,
        spent,
        remaining: budget.amount - spent,
        percentage:
          budget.amount > 0
            ? Math.min((spent / budget.amount) * 100, 100)
            : 0,
      };
    });
   // console.log(updatedBudgets);
    return res.status(200).json({
      success: true,
      count: updatedBudgets.length,
      budgets: updatedBudgets,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

async function getBudgetById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const budget = await Budget.findOne({ _id: id, user: userId }).lean();

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    return res.status(200).json({
      success: true,
      budget,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function updateBudget(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { category, amount, month } = req.body;

    const budget = await Budget.findOne({ _id: id, user: userId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category is required',
        });
      }
      budget.category = String(category).trim();
    }

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than or equal to 0',
        });
      }
      budget.amount = parsedAmount;
    }

    if (month !== undefined) {
      if (!String(month).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Month is required',
        });
      }
      budget.month = String(month).trim();
    }

    const updatedBudget = await budget.save();

    return res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      budget: updatedBudget,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

async function deleteBudget(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const budget = await Budget.findOne({ _id: id, user: userId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    await budget.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
}

module.exports = {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
};
