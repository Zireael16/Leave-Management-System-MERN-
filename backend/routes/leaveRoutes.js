const express = require('express');
const router = express.Router();
const { 
    applyLeave, 
    getMyLeaves, 
    getAllLeaves, 
    getPendingLeaves, 
    updateLeaveStatus, 
    getBalance 
} = require('../controllers/leaveController');
const { protect, admin } = require('../middleware/authMiddleware');

// Employee Routes
router.post('/', protect, applyLeave);
router.get('/my-requests', protect, getMyLeaves);
router.get('/balance', protect, getBalance);

// Manager Routes
router.get('/all', protect, admin, getAllLeaves);
router.get('/pending', protect, admin, getPendingLeaves);
router.put('/:id/status', protect, admin, updateLeaveStatus); // covers approve/reject

module.exports = router;