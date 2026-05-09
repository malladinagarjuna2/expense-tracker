import React, { useState } from 'react';
import { addExpense } from '../services/api';

const AddExpenseForm = ({ groupId, members, currentUser, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    paid_by: currentUser?.id || '',
    split_among: members.map((m) => m._id), // default: split among all
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const toggleSplitMember = (memberId) => {
    const already = form.split_among.includes(memberId);
    if (already && form.split_among.length === 1) return; // keep at least one
    setForm({
      ...form,
      split_among: already
        ? form.split_among.filter((id) => id !== memberId)
        : [...form.split_among, memberId],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (form.split_among.length === 0) {
      setError('Select at least one person to split with.');
      return;
    }

    setLoading(true);
    try {
      await addExpense(groupId, {
        title: form.title,
        amount: parseFloat(form.amount),
        paid_by: form.paid_by,
        split_among: form.split_among,
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  const perPersonAmount =
    form.amount && form.split_among.length > 0
      ? (parseFloat(form.amount) / form.split_among.length).toFixed(2)
      : '0.00';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Expense</h3>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-2 mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Dinner, Hotel, Cab"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid By</label>
            <select
              name="paid_by"
              value={form.paid_by}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} {m._id?.toString() === currentUser?.id?.toString() ? '(you)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Split Among
              {form.amount && (
                <span className="ml-2 text-xs text-indigo-600 font-normal">
                  ₹{perPersonAmount} per person
                </span>
              )}
            </label>
            <div className="space-y-2">
              {members.map((m) => (
                <label key={m._id} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.split_among.includes(m._id)}
                    onChange={() => toggleSplitMember(m._id)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm text-gray-700">
                    {m.name}{' '}
                    {m._id?.toString() === currentUser?.id?.toString() ? '(you)' : ''}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExpenseForm;
