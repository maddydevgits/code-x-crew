const crypto = require('crypto');

/**
 * Generate a SHA-256 hash for certificate data
 * @param {Object} data - Certificate data to hash
 * @returns {String} - Hexadecimal hash string
 */
const generateHash = (data) => {
  const dataString = JSON.stringify(data);
  return crypto.createHash('sha256').update(dataString).digest('hex');
};

/**
 * Generate a verification hash combining certificate hash and user ID
 * @param {String} certificateHash - Certificate hash
 * @param {String} userId - User ID
 * @returns {String} - Verification hash
 */
const generateVerificationHash = (certificateHash, userId) => {
  const combined = `${certificateHash}-${userId}-${Date.now()}`;
  return crypto.createHash('sha256').update(combined).digest('hex');
};

module.exports = {
  generateHash,
  generateVerificationHash,
};

