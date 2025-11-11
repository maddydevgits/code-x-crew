-- MongoDB Schema (converted to SQL for reference)
-- Note: This project uses MongoDB, but this SQL schema represents the structure

-- Users Collection
CREATE TABLE IF NOT EXISTS users (
    _id VARCHAR(24) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    nfcTagId VARCHAR(100) UNIQUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_nfcTagId (nfcTagId)
);

-- Certificates Collection
CREATE TABLE IF NOT EXISTS certificates (
    _id VARCHAR(24) PRIMARY KEY,
    userId VARCHAR(24) NOT NULL,
    certificateType ENUM('education', 'employment', 'criminal', 'identity', 'other') NOT NULL,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    issueDate DATE NOT NULL,
    expiryDate DATE,
    certificateNumber VARCHAR(100) UNIQUE,
    fileUrl VARCHAR(500),
    hash VARCHAR(64) UNIQUE NOT NULL,
    blockchainTxHash VARCHAR(66),
    blockchainBlockNumber INT,
    verified BOOLEAN DEFAULT FALSE,
    verifiedAt TIMESTAMP,
    metadata JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(_id),
    INDEX idx_userId (userId),
    INDEX idx_hash (hash),
    INDEX idx_verified (verified)
);

-- Verifications Collection
CREATE TABLE IF NOT EXISTS verifications (
    _id VARCHAR(24) PRIMARY KEY,
    certificateId VARCHAR(24) NOT NULL,
    userId VARCHAR(24) NOT NULL,
    verifierId VARCHAR(24),
    nfcTagId VARCHAR(100),
    verificationHash VARCHAR(64) UNIQUE NOT NULL,
    blockchainTxHash VARCHAR(66),
    status ENUM('pending', 'verified', 'rejected', 'expired') DEFAULT 'pending',
    verificationDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (certificateId) REFERENCES certificates(_id),
    FOREIGN KEY (userId) REFERENCES users(_id),
    FOREIGN KEY (verifierId) REFERENCES users(_id),
    INDEX idx_certificateId (certificateId),
    INDEX idx_userId (userId),
    INDEX idx_verificationHash (verificationHash),
    INDEX idx_status (status)
);

-- Audit Logs Collection
CREATE TABLE IF NOT EXISTS audits (
    _id VARCHAR(24) PRIMARY KEY,
    action ENUM('create', 'update', 'delete', 'verify', 'reject', 'login', 'logout') NOT NULL,
    userId VARCHAR(24),
    resourceType ENUM('user', 'certificate', 'verification', 'system'),
    resourceId VARCHAR(24),
    details JSON,
    ipAddress VARCHAR(45),
    userAgent VARCHAR(500),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(_id),
    INDEX idx_userId (userId),
    INDEX idx_action (action),
    INDEX idx_timestamp (timestamp)
);

