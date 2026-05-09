import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGroup, getExpenses, getBalances, addMember, deleteExpense } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AddExpenseForm from './AddExpenseForm';

const GroupDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState(null);
  const [activeTab, setActiveTab] = useState('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [memberSuccess, setMemberSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [groupRes, expensesRes, balancesRes] = await Promise.all([
        getGroup(id),
        getExpenses(id),
        getBalances(id),
      ]);
      setGroup(groupRes.data);
      setExpenses(expensesRes.data);
      setBalances(balancesRes.data);
    } catch (err) {
      if (err.response?.status === 403) navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    setMemberSuccess('');
    try {
      const res = await addMember(id, { email: memberEmail });
      setMemberSuccess(res.data.message);
      setMemberEmail('');
      fetchAll();
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Failed to add member.');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id, expenseId);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete expense.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-400">Loading group...</p>
        </div>
      </div>
    );
  }

  if (!group) return null;

  // MongoDB uses _id — normalize for easy comparison
  const userId = user?.id?.toString();
  const isCreator = group.createdBy?._id?.toString() === userId;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm text-gray-400 hover:text-gray-600 mb-2 flex items-center gap-1"
            >
              ← Back
            </button>
            <h2 className="text-2xl font-bold text-gray-800">{group.name}</h2>
            {group.description && (
              <p className="text-sm text-gray-500 mt-1">{group.description}</p>
            )}
          </div>
          <button
            onClick={() => setShowAddExpense(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            + Add Expense
          </button>
        </div>

        {/* Members */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">
              Members ({group.members?.length})
            </h3>
            {isCreator && (
              <button
                onClick={() => setShowAddMember(!showAddMember)}
                className="text-xs text-indigo-600 hover:underline"
              >
                + Add Member
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {group.members?.map((m) => (
              <span
                key={m._id}
                className="bg-indigo-50 text-indigo-700 text-xs px-3 py-1 rounded-full font-medium"
              >
                {m.name} {m._id?.toString() === userId ? '(you)' : ''}
              </span>
            ))}
          </div>

          {showAddMember && (
            <form onSubmit={handleAddMember} className="mt-4 flex gap-2">
              <input
                type="email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="Enter member's email"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
              >
                Add
              </button>
            </form>
          )}
          {memberError && <p className="text-red-500 text-xs mt-2">{memberError}</p>}
          {memberSuccess && <p className="text-green-600 text-xs mt-2">{memberSuccess}</p>}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              activeTab === 'expenses'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Expenses
          </button>
          <button
            onClick={() => setActiveTab('balances')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              activeTab === 'balances'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Balances
          </button>
        </div>

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
                <p className="text-gray-400 text-sm">No expenses yet. Add one!</p>
              </div>
            ) : (
              expenses.map((expense) => {
                const paidByMe = expense.paidBy?._id?.toString() === userId;
                const createdByMe = expense.createdBy?._id?.toString() === userId;
                return (
                  <div key={expense._id} className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-800">{expense.title}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Paid by{' '}
                          <span className="font-medium text-gray-700">
                            {expense.paidBy?.name}
                          </span>
                          {paidByMe ? ' (you)' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-800">
                          ₹{parseFloat(expense.amount).toFixed(2)}
                        </p>
                        {createdByMe && (
                          <button
                            onClick={() => handleDeleteExpense(expense._id)}
                            className="text-xs text-red-400 hover:text-red-600 mt-1"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {expense.splits?.map((s) => (
                        <span
                          key={s.user?._id}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                        >
                          {s.user?.name}: ₹{parseFloat(s.amount).toFixed(2)}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(expense.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Balances Tab */}
        {activeTab === 'balances' && balances && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-700 mb-4">Settlement Summary</h3>
              {balances.debts.length === 0 ? (
                <p className="text-sm text-green-600 font-medium">✅ All settled up!</p>
              ) : (
                <div className="space-y-2">
                  {balances.debts.map((debt, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-red-500">{debt.from}</span>
                      <span className="text-gray-400">owes</span>
                      <span className="font-medium text-green-600">{debt.to}</span>
                      <span className="ml-auto font-bold text-gray-800">
                        ₹{debt.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-700 mb-4">Per Member Balance</h3>
              <div className="space-y-2">
                {balances.memberSummary.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">
                      {m.name}{' '}
                      {m.id?.toString() === userId && (
                        <span className="text-gray-400">(you)</span>
                      )}
                    </span>
                    <span
                      className={`font-semibold ${
                        m.balance > 0
                          ? 'text-green-600'
                          : m.balance < 0
                          ? 'text-red-500'
                          : 'text-gray-400'
                      }`}
                    >
                      {m.balance > 0
                        ? `+₹${m.balance.toFixed(2)}`
                        : m.balance < 0
                        ? `-₹${Math.abs(m.balance).toFixed(2)}`
                        : '₹0.00'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpenseForm
          groupId={id}
          members={group.members}
          currentUser={user}
          onClose={() => setShowAddExpense(false)}
          onSuccess={() => {
            setShowAddExpense(false);
            fetchAll();
          }}
        />
      )}
    </div>
  );
};

export default GroupDetails;
