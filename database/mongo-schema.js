// MongoDB Schema Definitions
// This file documents the MongoDB schema structure used in the application

const mongoose = require('mongoose');

// User Schema
const userSchema = {
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  nfcTagId: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

// Certificate Schema
const certificateSchema = {
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  certificateType: { 
    type: String, 
    required: true, 
    enum: ['education', 'employment', 'criminal', 'identity', 'other'] 
  },
  title: { type: String, required: true },
  issuer: { type: String, required: true },
  issueDate: { type: Date, required: true },
  expiryDate: { type: Date },
  certificateNumber: { type: String, unique: true, sparse: true },
  fileUrl: { type: String },
  hash: { type: String, required: true, unique: true },
  blockchainTxHash: { type: String },
  blockchainBlockNumber: { type: Number },
  verified: { type: Boolean, default: false },
  verifiedAt: { type: Date },
  metadata: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

// Verification Schema
const verificationSchema = {
  certificateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  verifierId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  nfcTagId: { type: String },
  verificationHash: { type: String, required: true, unique: true },
  blockchainTxHash: { type: String },
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'rejected', 'expired'], 
    default: 'pending' 
  },
  verificationDate: { type: Date, default: Date.now },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
};

// Audit Schema
const auditSchema = {
  action: { 
    type: String, 
    required: true, 
    enum: ['create', 'update', 'delete', 'verify', 'reject', 'login', 'logout'] 
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resourceType: { type: String, enum: ['user', 'certificate', 'verification', 'system'] },
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  details: { type: mongoose.Schema.Types.Mixed },
  ipAddress: { type: String },
  userAgent: { type: String },
  timestamp: { type: Date, default: Date.now }
};

module.exports = {
  userSchema,
  certificateSchema,
  verificationSchema,
  auditSchema
};

