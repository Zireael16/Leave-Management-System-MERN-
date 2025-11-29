const Leave = require('../models/Leave');
const User = require('../models/User');

// Helper to match Schema keys exactly
const getBalanceKey = (leaveType) => {
    if (leaveType === 'vacation') return 'vacation';
    return `${leaveType}Leave`; // 'sick' -> 'sickLeave', 'casual' -> 'casualLeave'
};

// @desc    Apply for a leave
// @route   POST /api/leaves
const applyLeave = async (req, res) => {
    const { leaveType, startDate, endDate, reason, totalDays } = req.body;

    const user = await User.findById(req.user.id);
    const balanceKey = getBalanceKey(leaveType); // FIX: Get correct key

    if (user.leaveBalance[balanceKey] < totalDays) {
        return res.status(400).json({ message: `Insufficient ${leaveType} leave balance` });
    }

    const leave = await Leave.create({
        userId: req.user.id,
        leaveType,
        startDate,
        endDate,
        reason,
        totalDays
    });

    res.status(201).json(leave);
};

// @desc    Get current user's leaves
// @route   GET /api/leaves/my-requests
const getMyLeaves = async (req, res) => {
    const leaves = await Leave.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(leaves);
};

// @desc    Get all leaves (Manager only)
// @route   GET /api/leaves/all
const getAllLeaves = async (req, res) => {
    const leaves = await Leave.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.status(200).json(leaves);
};

// @desc    Get pending leaves (Manager only)
// @route   GET /api/leaves/pending
const getPendingLeaves = async (req, res) => {
    const leaves = await Leave.find({ status: 'pending' }).populate('userId', 'name email');
    res.status(200).json(leaves);
};

// @desc    Update leave status (Approve/Reject)
// @route   PUT /api/leaves/:id/status
const updateLeaveStatus = async (req, res) => {
    const { status } = req.body;
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
        return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
        return res.status(400).json({ message: 'Leave request is already processed' });
    }

    if (status === 'approved') {
        const user = await User.findById(leave.userId);
        const balanceKey = getBalanceKey(leave.leaveType); // FIX: Get correct key
        
        if (user.leaveBalance[balanceKey] < leave.totalDays) {
            return res.status(400).json({ message: `Cannot approve: Insufficient ${leave.leaveType} leave balance` });
        }

        user.leaveBalance[balanceKey] -= leave.totalDays;
        await user.save();
    }

    leave.status = status;
    const updatedLeave = await leave.save();

    const populatedLeave = await Leave.findById(updatedLeave._id).populate('userId', 'name email');

    res.status(200).json(populatedLeave);
};

// @desc    Get user balance
// @route   GET /api/leaves/balance
const getBalance = async (req, res) => {
    const user = await User.findById(req.user.id);
    res.status(200).json(user.leaveBalance);
};

module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    getPendingLeaves,
    updateLeaveStatus,
    getBalance
};