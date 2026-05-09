const express = require('express');
const router = express.Router();
const { createGroup, getMyGroups, getGroupById, addMember } = require('../controllers/groupController');
const auth = require('../middleware/auth');

router.post('/', auth, createGroup);
router.get('/', auth, getMyGroups);
router.get('/:id', auth, getGroupById);
router.post('/:id/members', auth, addMember);

module.exports = router;
