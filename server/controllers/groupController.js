const Group = require('../models/Group');
const User = require('../models/User');
const Expense = require('../models/Expense');

// Create a group
const createGroup = async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Group name is required.' });
  }

  try {
    const group = await Group.create({
      name,
      description: description || '',
      createdBy: req.user.id,
      members: [req.user.id], // creator is auto-added
    });

    await group.populate('members', 'name email');
    await group.populate('createdBy', 'name email');

    res.status(201).json(group);
  } catch (err) {
    console.error('Create group error:', err.message);
    res.status(500).json({ message: 'Server error while creating group.' });
  }
};

// Get all groups for logged-in user
const getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user.id })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    // Attach expense count to each group
    const groupsWithCount = await Promise.all(
      groups.map(async (g) => {
        const expenseCount = await Expense.countDocuments({ group: g._id });
        return {
          ...g.toObject(),
          member_count: g.members.length,
          expense_count: expenseCount,
        };
      })
    );

    res.json(groupsWithCount);
  } catch (err) {
    console.error('Get groups error:', err.message);
    res.status(500).json({ message: 'Server error while fetching groups.' });
  }
};

// Get a single group
const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email')
      .populate('createdBy', 'name email');

    if (!group) {
      return res.status(404).json({ message: 'Group not found.' });
    }

    // Check membership
    const isMember = group.members.some((m) => m._id.toString() === req.user.id);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this group.' });
    }

    res.json(group);
  } catch (err) {
    console.error('Get group error:', err.message);
    res.status(500).json({ message: 'Server error while fetching group.' });
  }
};

// Add a member by email
const addMember = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found.' });

    // Only creator can add members
    if (group.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the group creator can add members.' });
    }

    const newUser = await User.findOne({ email });
    if (!newUser) {
      return res.status(404).json({ message: 'No user found with that email.' });
    }

    const alreadyMember = group.members.some((m) => m.toString() === newUser._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member of this group.' });
    }

    group.members.push(newUser._id);
    await group.save();

    res.json({ message: `${newUser.name} added to the group.`, user: { id: newUser._id, name: newUser.name, email: newUser.email } });
  } catch (err) {
    console.error('Add member error:', err.message);
    res.status(500).json({ message: 'Server error while adding member.' });
  }
};

module.exports = { createGroup, getMyGroups, getGroupById, addMember };
