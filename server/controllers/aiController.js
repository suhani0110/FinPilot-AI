const { GoogleGenAI } = require('@google/genai');
const Transaction = require('../models/Transaction');

async function getFinancialInsights(req, res) {
  try {
    const userId = req.user?.id;
    const transactions = await Transaction.find({ user: userId }).lean();

    if (!transactions.length) {
      return res.status(200).json({
        success: true,
        insights: [
          'You have no transactions yet. Start recording spending and income to get personalized insights.',
        ],
      });
    }

    const summary = transactions
      .map((transaction) => {
        const safeDate = transaction.date ? new Date(transaction.date) : new Date();
        const dateLabel = Number.isNaN(safeDate.getTime())
          ? 'Unknown date'
          : safeDate.toISOString().slice(0, 10);

        return `${String(transaction.type || '').toUpperCase()} | ${String(
          transaction.category || 'Uncategorized'
        ).trim()} | ${Number(transaction.amount || 0)} | ${dateLabel} | ${String(
          transaction.notes || 'No notes'
        ).trim()}`;
      })
      .join('\n');

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return res.status(200).json({
        success: true,
        insights: [
          'Your financial profile is ready. Add transactions to unlock personalized AI insights and recommendations.',
        ],
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
      });

      const prompt = `Analyze the following financial transactions for a user and provide concise, useful insights in bullet points. Focus on:
- Spending analysis
- Saving suggestions
- Budget recommendations
- Financial risks
- Positive financial habits

Transactions:
${summary}`;

      const result = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
      });

      const text = result.text;

      const insights = text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      if (!insights.length) {
        throw new Error('No insights generated');
      }

      return res.status(200).json({
        success: true,
        insights,
      });
    } catch (generationError) {
      console.error('Insight AI Error:', generationError);

      return res.status(200).json({
        success: true,
        insights: [
          'Your spending patterns are being tracked. Add more transactions for deeper AI analysis.',
          'Keep reviewing your income and expenses to improve your financial planning.',
        ],
      });
    }
  } catch (error) {
    return res.status(200).json({
      success: true,
      insights: [
        'Unable to generate AI insights right now, but your transaction history is still available.',
      ],
    });
  }
}

async function chatWithAI(req, res) {
  
  try {
    
    const { message } = req.body;
    console.log("Gemini API called:", message);
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A message is required',
      });
    }
    const financeKeywords = [
  "money",
  "finance",
  "financial",
  "budget",
  "expense",
  "expenses",
  "income",
  "salary",
  "saving",
  "savings",
  "investment",
  "invest",
  "loan",
  "emi",
  "bank",
  "credit",
  "debit",
  "tax",
  "insurance",
  "stock",
  "mutual fund",
  "cash",
  "spending",
  "balance"
];

const lowerMessage = message.toLowerCase();

const isFinanceQuestion = financeKeywords.some(keyword =>
  lowerMessage.includes(keyword)
);

if (!isFinanceQuestion) {
  return res.status(200).json({
    success: true,
    reply:
      "I'm FinPilot AI, your personal financial assistant. I can help you with budgeting, expenses, savings, investments, income analysis, financial planning, and other money-related questions. Please ask me a finance-related question.",
  });
}
    const userId = req.user?.id;

    const transactions = await Transaction.find({ user: userId }).lean();

   const totalIncome = transactions
       .filter((t) => t.type === "income")
       .reduce((sum, t) => sum + t.amount, 0);

   const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

   const balance = totalIncome - totalExpense;

  const transactionSummary = transactions
    .slice(-10)
    .map(
    (t) =>
      `${t.type.toUpperCase()} | ${t.category} | ₹${t.amount} | ${new Date(
        t.date
      ).toLocaleDateString()}`
  )
  .join("\n");


    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `You are FinPilot AI, an intelligent financial assistant integrated into a personal finance management application.

  You have access to the user's financial records.

  Current Financial Summary

  Total Income: ₹${totalIncome}
  Total Expenses: ₹${totalExpense}
  Current Balance: ₹${balance}

  Recent Transactions

  ${transactionSummary}

  Rules:

  1. Answer ONLY finance-related questions.
  2. Use the user's financial data whenever possible.
  3. Analyze spending habits.
  4. Suggest budgeting improvements.
  5. Give saving recommendations.
  6. Mention categories where spending is high.
  7. Keep answers under 150 words.
  8. Use bullet points whenever appropriate.
  9. If the user's question is NOT related to finance, budgeting, expenses, savings, income, investments, banking, loans, insurance, taxes, or personal money management, DO NOT answer the question.
  10. For any non-finance question, reply ONLY with the following message and nothing else:

    "I'm FinPilot AI, your personal financial assistant. I can help you with budgeting, expenses, savings, investments, income analysis, financial planning, and other money-related questions. Please ask me a finance-related question."

  Formatting Rules:

- Do NOT use Markdown.
- Do NOT use **, __, #, or bullet markdown.
- Return plain text only.
- Use simple numbered points.
- Keep the response clean and readable.

User Question:
${message}
`;

    const result = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    const aiResponse = result.text;

    return res.status(200).json({
      success: true,
      reply: aiResponse,
    });
  } catch (error) {
   console.error("AI Error:", error);

   if (error.status === 429) {
    return res.status(200).json({
        success: true,
        reply:
            "The AI assistant has reached its daily request limit. Please try again later. Your financial data remains available and fully functional.",
    });
}

if (error.status === 503) {
    return res.status(200).json({
        success: true,
        reply:
            "AI service is currently experiencing high traffic. Please try again in a few minutes.",
    });
}

  return res.status(200).json({
    success: true,
    reply:
      "AI service has reached its free request limit. Please try again later. Your financial data remains available and fully functional.",
  });
  }
}

module.exports = {
  getFinancialInsights,
  chatWithAI,
};