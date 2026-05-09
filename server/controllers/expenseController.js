const Expense = require('../models/Expense');
const Group = require('../models/Group');

// Add an expense
const addExpense = async (req, res) => {
  const { group_id } = req.params;
  const { title, amount, paid_by, split_among } = req.body;

  if (!title || !amount || !paid_by || !split_among || split_among.length === 0) {
    return res.status(400).json({ message: 'Please provide title, amount, paid_by, and split_among.' });
  }

  if (isNaN(amount) || Number(amount) <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number.' });
  }

  try {
    const group = await Group.findById(group_id);
    if (!group) return res.status(404).json({ message: 'Group not found.' });

    const isMember = group.members.some((m) => m.toString() === req.user.id);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this group.' });
    }

    const splitAmount = parseFloat((Number(amount) / split_among.length).toFixed(2));

    const splits = split_among.map((userId) => ({
      user: userId,
      amount: splitAmount,
    }));

    const expense = await Expense.create({
      group: group_id,
      title,
      amount: Number(amount),
      paidBy: paid_by,
      createdBy: req.user.id,
      splits,
    });

    await expense.populate('paidBy', 'name');
    await expense.populate('splits.user', 'name');

    res.status(201).json(expense);
  } catch (err) {
    console.error('Add expense error:', err.message);
    res.status(500).json({ message: 'Server error while adding expense.' });
  }
};

// Get all expenses for a group
const getGroupExpenses = async (req, res) => {
  const { group_id } = req.params;

  try {
    const group = await Group.findById(group_id);
    if (!group) return res.status(404).json({ message: 'Group not found.' });

    const isMember = group.members.some((m) => m.toString() === req.user.id);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this group.' });
    }

    const expenses = await Expense.find({ group: group_id })
      .populate('paidBy', 'name')
      .populate('createdBy', 'name')
      .populate('splits.user', 'name')
      .sort({ createdAt: -1 });

    res.json(expenses);
  } catch (err) {
    console.error('Get expenses error:', err.message);
    res.status(500).json({ message: 'Server error while fetching expenses.' });
  }
};

// Delete an expense
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });

    if (expense.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the creator can delete this expense.' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense deleted successfully.' });
  } catch (err) {
    console.error('Delete expense error:', err.message);
    res.status(500).json({ message: 'Server error while deleting expense.' });
  }
};

module.exports = { addExpense, getGroupExpenses, deleteExpense };
