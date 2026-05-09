const Expense = require('../models/Expense');
const Group = require('../models/Group');

// Calculate balances for a group
const getGroupBalances = async (req, res) => {
  const { group_id } = req.params;

  try {
    const group = await Group.findById(group_id).populate('members', 'name');
    if (!group) return res.status(404).json({ message: 'Group not found.' });

    const isMember = group.members.some((m) => m._id.toString() === req.user.id);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this group.' });
    }

    const expenses = await Expense.find({ group: group_id })
      .populate('paidBy', 'name')
      .populate('splits.user', 'name');

    // Build net balance map: positive = owed money, negative = owes money
    const net = {};
    group.members.forEach((m) => {
      net[m._id.toString()] = { id: m._id, name: m.name, balance: 0 };
    });

    expenses.forEach((expense) => {
      const payerId = expense.paidBy._id.toString();

      expense.splits.forEach((split) => {
        const splitUserId = split.user._id.toString();
        const amt = parseFloat(split.amount);

        // Payer gets credited
        if (net[payerId]) net[payerId].balance += amt;
        // Split user gets debited
        if (net[splitUserId]) net[splitUserId].balance -= amt;
      });
    });

    // Simplify debts
    const debts = simplifyDebts(Object.values(net));

    const memberSummary = Object.values(net).map((m) => ({
      id: m.id,
      name: m.name,
      balance: parseFloat(m.balance.toFixed(2)),
    }));

    res.json({ memberSummary, debts });
  } catch (err) {
    console.error('Balance error:', err.message);
    res.status(500).json({ message: 'Server error while calculating balances.' });
  }
};

// Greedy debt simplification algorithm
function simplifyDebts(members) {
  const creditors = [];
  const debtors = [];

  members.forEach((m) => {
    const bal = parseFloat(m.balance.toFixed(2));
    if (bal > 0) creditors.push({ ...m, amount: bal });
    else if (bal < 0) debtors.push({ ...m, amount: Math.abs(bal) });
  });

  const debts = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    debts.push({
      from: debtor.name,
      from_id: debtor.id,
      to: creditor.name,
      to_id: creditor.id,
      amount: parseFloat(amount.toFixed(2)),
    });

    debtor.amount = parseFloat((debtor.amount - amount).toFixed(2));
    creditor.amount = parseFloat((creditor.amount - amount).toFixed(2));

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return debts;
}

// Dashboard summary
const getDashboard = async (req, res) => {
  const userId = req.user.id;

  try {
    // Groups user belongs to
    const groups = await Group.find({ members: userId });
    const groupIds = groups.map((g) => g._id);

    // All expenses in those groups
    const expenses = await Expense.find({ group: { $in: groupIds } });

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Amount user owes (splits where user is not the payer)
    let totalYouOwe = 0;
    let totalOwedToYou = 0;

    expenses.forEach((expense) => {
      const payerId = expense.paidBy.toString();

      expense.splits.forEach((split) => {
        const splitUserId = split.user.toString();
        const amt = parseFloat(split.amount);

        if (splitUserId === userId && payerId !== userId) {
          totalYouOwe += amt;
        }
        if (payerId === userId && splitUserId !== userId) {
          totalOwedToYou += amt;
        }
      });
    });

    res.json({
      groups_count: groups.length,
      expenses_count: expenses.length,
      total_expenses: parseFloat(totalExpenses.toFixed(2)),
      total_you_owe: parseFloat(totalYouOwe.toFixed(2)),
      total_owed_to_you: parseFloat(totalOwedToYou.toFixed(2)),
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ message: 'Server error while fetching dashboard.' });
  }
};

module.exports = { getGroupBalances, getDashboard };
