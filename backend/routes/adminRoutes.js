const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/dashboard', authenticate, requireAdmin, adminController.getDashboard);
router.get('/users', authenticate, requireAdmin, adminController.getAllUsers);
router.get('/certificates', authenticate, requireAdmin, adminController.getAllCertificates);
router.get('/verifications', authenticate, requireAdmin, adminController.getAllVerifications);
router.get('/audit-logs', authenticate, requireAdmin, adminController.getAuditLogs);
router.put('/users/:userId/role', authenticate, requireAdmin, adminController.updateUserRole);
router.delete('/users/:userId', authenticate, requireAdmin, adminController.deleteUser);

module.exports = router;

