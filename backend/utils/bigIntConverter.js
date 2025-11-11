/**
 * Utility functions to convert BigInt values to Numbers for MongoDB compatibility
 * Web3.js v4 returns BigInt values, but MongoDB Number type doesn't support BigInt
 */

/**
 * Convert BigInt or number to Number
 * @param {BigInt|Number|String} value - Value to convert
 * @returns {Number} - Converted number
 */
const toNumber = (value) => {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (typeof value === 'bigint') {
    return Number(value);
  }
  
  if (typeof value === 'string') {
    // Handle string representation of BigInt (e.g., "7n")
    if (value.endsWith('n')) {
      return Number(value.slice(0, -1));
    }
    // Try to parse as number
    const parsed = Number(value);
    return isNaN(parsed) ? value : parsed;
  }
  
  return typeof value === 'number' ? value : Number(value);
};

/**
 * Convert BigInt or number to String (for very large numbers)
 * @param {BigInt|Number|String} value - Value to convert
 * @returns {String} - Converted string
 */
const toString = (value) => {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (typeof value === 'bigint') {
    return value.toString();
  }
  
  return String(value);
};

/**
 * Convert transaction object BigInt fields to Numbers
 * @param {Object} tx - Transaction object from Web3
 * @returns {Object} - Transaction object with converted values
 */
const convertTransaction = (tx) => {
  if (!tx) return null;
  
  return {
    ...tx,
    blockNumber: toNumber(tx.blockNumber),
    gas: toNumber(tx.gas),
    gasPrice: toNumber(tx.gasPrice),
    value: toNumber(tx.value),
    nonce: toNumber(tx.nonce),
    transactionIndex: toNumber(tx.transactionIndex),
  };
};

/**
 * Convert blockchain data object BigInt fields to Numbers
 * @param {Object} data - Blockchain data object
 * @returns {Object} - Data object with converted values
 */
const convertBlockchainData = (data) => {
  if (!data) return null;
  
  const converted = { ...data };
  
  if (data.timestamp) {
    converted.timestamp = toNumber(data.timestamp);
  }
  
  if (data.blockNumber) {
    converted.blockNumber = toNumber(data.blockNumber);
  }
  
  return converted;
};

module.exports = {
  toNumber,
  toString,
  convertTransaction,
  convertBlockchainData,
};

