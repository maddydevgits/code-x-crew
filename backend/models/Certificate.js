const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  certificateType: {
    type: String,
    required: true,
    enum: ['education', 'employment', 'criminal', 'identity', 'other'],
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  issuer: {
    type: String,
    required: true,
    trim: true,
  },
  issueDate: {
    type: Date,
    required: true,
  },
  expiryDate: {
    type: Date,
  },
  certificateNumber: {
    type: String,
    unique: true,
    sparse: true,
  },
  rfidTagId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true,
  },
  fileUrl: {
    type: String,
  },
  hash: {
    type: String,
    required: true,
    unique: true,
  },
  blockchainTxHash: {
    type: String,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  verifiedAt: {
    type: Date,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// blockchainBlockNumber hooks removed - field no longer stored

module.exports = mongoose.model('Certificate', certificateSchema);
