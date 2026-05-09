const express = require('express');
const router = express.Router();
const { getGroupBalances, getDashboard } = require('../controllers/balanceController');
const auth = require('../middleware/auth');

router.get('/dashboard', auth, getDashboard);
router.get('/groups/:group_id/balances', auth, getGroupBalances);

module.exports = router;
