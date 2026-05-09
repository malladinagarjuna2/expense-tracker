const express = require('express');
const router = express.Router({ mergeParams: true });
const { addExpense, getGroupExpenses, deleteExpense } = require('../controllers/expenseController');
const auth = require('../middleware/auth');

router.post('/', auth, addExpense);
router.get('/', auth, getGroupExpenses);
router.delete('/:id', auth, deleteExpense);

module.exports = router;
