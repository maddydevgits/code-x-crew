const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema({
  certificateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certificate',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  verifierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  nfcTagId: {
    type: String,
  },
  verificationHash: {
    type: String,
    required: true,
    unique: true,
  },
  blockchainTxHash: {
    type: String,
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending',
  },
  verificationDate: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Verification', verificationSchema);

