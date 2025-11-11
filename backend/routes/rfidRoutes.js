const express = require('express');
const router = express.Router();
const rfidController = require('../controllers/rfidController');

// ESP32 sends RFID scan here
router.post('/scan', rfidController.handleRFIDScan);

// SSE endpoint for real-time updates (scan.html connects here)
router.get('/stream', rfidController.sseEndpoint);

// Get last scan (polling fallback)
router.get('/last-scan', rfidController.getLastScan);

// Debug endpoint to list all RFID tags
router.get('/debug/tags', rfidController.listAllRfidTags);

module.exports = router;

