function TransactionForm({ formData, onChange, onSubmit, submitting }) {
  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm md:grid-cols-2 xl:grid-cols-3 xl:p-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Title</label>
        <input name="title" value={formData.title} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" placeholder="e.g. Salary" />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Amount</label>
        <input name="amount" type="number" min="0" step="0.01" value={formData.amount} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" placeholder="0.00" />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Category</label>
        <input name="category" value={formData.category} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" placeholder="e.g. Salary" />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Type</label>
        <select name="type" value={formData.type} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" required>
          <option value="">Select Transaction Type</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Date</label>
        <input name="date" type="date" value={formData.date} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Notes</label>
        <input name="notes" value={formData.notes} onChange={onChange} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition-all duration-300 ease-out placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" placeholder="Optional" />
      </div>
      <div className="md:col-span-2 xl:col-span-3">
        <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-3 font-medium text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70">
          {submitting ? 'Adding transaction...' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}

export default TransactionForm;