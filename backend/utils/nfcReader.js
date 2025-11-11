/**
 * NFC/RFID Reader Utility
 * This module handles NFC/RFID tag data processing
 * In a real implementation, this would interface with hardware readers
 */

/**
 * Validate NFC/RFID tag ID format
 * @param {String} tagId - NFC/RFID tag identifier
 * @returns {Boolean} - True if valid format
 */
const validateTagId = (tagId) => {
  if (!tagId || typeof tagId !== 'string') return false;
  // Basic validation - adjust based on your tag format
  return tagId.length >= 8 && /^[0-9A-Fa-f]+$/.test(tagId);
};

/**
 * Process NFC/RFID tag data
 * @param {String} tagId - Tag identifier
 * @param {Object} additionalData - Any additional data from the tag
 * @returns {Object} - Processed tag data
 */
const processTagData = (tagId, additionalData = {}) => {
  if (!validateTagId(tagId)) {
    throw new Error('Invalid NFC/RFID tag ID format');
  }

  return {
    tagId: tagId.toUpperCase(),
    scannedAt: new Date(),
    ...additionalData,
  };
};

/**
 * Simulate NFC/RFID reading (for development/testing)
 * @returns {String} - Simulated tag ID
 */
const simulateTagRead = () => {
  // Generate a random tag ID for simulation
  const randomId = Math.random().toString(16).substring(2, 18).toUpperCase();
  return randomId;
};

module.exports = {
  validateTagId,
  processTagData,
  simulateTagRead,
};

