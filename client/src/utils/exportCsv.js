export function exportTransactionsCsv(transactions) {
  const escapeValue = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const exportDate = new Date().toISOString().slice(0, 10);
  const csvRows = [
    ['Date', 'Title', 'Category', 'Type', 'Amount', 'Notes'],
    ...transactions.map((transaction) => [
      (() => {
        const rawDate = transaction.date || transaction.createdAt;
        const parsedDate = rawDate ? new Date(rawDate) : null;

        return parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : '';
      })(),
      transaction.title || '',
      transaction.category || '',
      transaction.type || '',
      transaction.amount ?? '',
      transaction.notes || '',
    ]),
  ];
  const csvContent = csvRows.map((row) => row.map(escapeValue).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `transactions-${exportDate}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}