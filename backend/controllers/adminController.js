const User = require('../models/User');
const Certificate = require('../models/Certificate');
const Verification = require('../models/Verification');
const Audit = require('../models/Audit');
const env = require('../config/env');

exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCertificates = await Certificate.countDocuments();
    const totalVerifications = await Verification.countDocuments({ status: 'verified' });
    const pendingVerifications = await Verification.countDocuments({ status: 'pending' });

    const recentCertificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'firstName lastName email');

    const recentVerifications = await Verification.find()
      .sort({ verificationDate: -1 })
      .limit(10)
      .populate('certificateId')
      .populate('userId', 'firstName lastName email');

    res.json({
      stats: {
        totalUsers,
        totalCertificates,
        totalVerifications,
        pendingVerifications,
      },
      recentCertificates,
      recentVerifications,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'firstName lastName email');

    res.json({ certificates });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllVerifications = async (req, res) => {
  try {
    const verifications = await Verification.find()
      .sort({ verificationDate: -1 })
      .populate('certificateId')
      .populate('userId', 'firstName lastName email')
      .populate('verifierId', 'firstName lastName email');

    res.json({ verifications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const { limit = 100, skip = 0 } = req.query;
    const logs = await Audit.find()
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('userId', 'firstName lastName email');

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

