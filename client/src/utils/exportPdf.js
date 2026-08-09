import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportTransactionsPdf(transactions) {
  const doc = new jsPDF();
  const reportDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const totalIncome = transactions.filter((transaction) => String(transaction.type || '').toLowerCase() === 'income').reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
  const totalExpenses = transactions.filter((transaction) => String(transaction.type || '').toLowerCase() === 'expense').reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
  const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  const rows = transactions.map((transaction) => [formatDate(transaction.date || transaction.createdAt), transaction.title || '', transaction.category || '', transaction.type || '', `INR ${Number(transaction.amount || 0).toLocaleString()}`, transaction.notes || '']);

  doc.setFontSize(18);
  doc.text('FinPilot AI Transactions Report', 14, 18);
  doc.setFontSize(11);
  doc.text(`Generated on: ${reportDate}`, 14, 26);
  doc.text(`Total Income: INR ${totalIncome.toLocaleString("en-IN")}`, 14, 36);
  doc.text(`Total Expenses: INR ${totalExpenses.toLocaleString("en-IN")}`, 14, 43);
  doc.text(`Net Savings: INR ${ (totalIncome - totalExpenses).toLocaleString("en-IN")}`, 14, 50);

  autoTable(doc, {
    startY: 58,
    head: [['Date', 'Title', 'Category', 'Type', 'Amount', 'Notes']],
    body: rows,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [15, 23, 42] },
  });

  doc.save(`transactions-${new Date().toISOString().slice(0, 10)}.pdf`);
}