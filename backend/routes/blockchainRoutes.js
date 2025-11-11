const express = require('express');
const router = express.Router();
const blockchainController = require('../controllers/blockchainController');
const { authenticate } = require('../middleware/auth');

router.get('/status', authenticate, blockchainController.getBlockchainStatus);
router.get('/verify/:hash', blockchainController.verifyOnBlockchain);
router.get('/proof/:hash', blockchainController.getCertificateProof);

module.exports = router;

