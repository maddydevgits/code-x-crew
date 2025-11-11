const Certificate = require('../models/Certificate');
const Verification = require('../models/Verification');
const Audit = require('../models/Audit');
const { generateHash, generateVerificationHash } = require('../utils/hashGenerator');
const { getContract, getAccount } = require('../blockchain/connect');
const { toNumber } = require('../utils/bigIntConverter');
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const createAuditLog = async (action, userId, resourceType, resourceId, req) => {
  try {
    await Audit.create({
      action,
      userId,
      resourceType,
      resourceId,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent'),
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
};

exports.registerCertificate = async (req, res) => {
  try {
    const {
      certificateType,
      title,
      issuer,
      issueDate,
      expiryDate,
      certificateNumber,
      rfidTagId,
      metadata,
    } = req.body;

    if (!certificateType || !title || !issuer || !issueDate) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Generate certificate hash
    // If file is uploaded, use file hash; otherwise use data hash
    let hash;
    
    if (req.file) {
      // Calculate hash from uploaded file
      const filePath = req.file.path;
      const fileBuffer = fs.readFileSync(filePath);
      hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
      console.log('File hash calculated:', hash);
      console.log('File path:', filePath);
      console.log('File size:', fileBuffer.length, 'bytes');
    } else {
      // Use data hash if no file uploaded
      const certificateData = {
        userId: req.userId,
        certificateType,
        title,
        issuer,
        issueDate,
        expiryDate,
        certificateNumber,
        timestamp: Date.now(),
      };
      hash = generateHash(certificateData);
    }

    // Check if certificate with this hash already exists
    const existingCert = await Certificate.findOne({ hash });
    if (existingCert) {
      return res.status(400).json({ error: 'Certificate already registered' });
    }

    // Register on blockchain
    let blockchainTxHash = null;

    try {
      const contract = getContract();
      const account = getAccount();

      const tx = await contract.methods
        .registerCertificate(hash, certificateType)
        .send({ from: account, gas: 300000 });

      blockchainTxHash = tx.transactionHash;
      
      console.log('Transaction details:', {
        hash: blockchainTxHash,
        // blockNumber not stored - can be retrieved from blockchain if needed
      });
    } catch (blockchainError) {
      console.error('Blockchain registration error:', blockchainError);
      // Continue with database registration even if blockchain fails
    }

    // Check if RFID tag ID already exists (if provided)
    if (rfidTagId) {
      const existingRfidCert = await Certificate.findOne({ rfidTagId: rfidTagId.toUpperCase().trim() });
      if (existingRfidCert) {
        return res.status(400).json({ error: 'RFID tag ID already registered' });
      }
    }

    // Save to database
    const certificate = await Certificate.create({
      userId: req.userId,
      certificateType,
      title,
      issuer,
      issueDate,
      expiryDate,
      certificateNumber,
      rfidTagId: rfidTagId ? rfidTagId.toUpperCase().trim() : undefined,
      fileUrl: req.file ? `/uploads/${req.file.filename}` : null,
      hash,
      blockchainTxHash,
      // blockchainBlockNumber removed - not critical, can be retrieved from blockchain if needed
      metadata,
    });

    await createAuditLog('create', req.userId, 'certificate', certificate._id, req);

    res.status(201).json({
      message: 'Certificate registered successfully',
      certificate,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .populate('userId', 'firstName lastName email');

    res.json({ certificates });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('userId', 'firstName lastName email');

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json({ certificate });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.verifyCertificate = async (req, res) => {
  try {
    const { certificateId, nfcTagId, notes } = req.body;

    const certificate = await Certificate.findById(certificateId);
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Check if already verified
    if (certificate.verified) {
      return res.status(400).json({ error: 'Certificate is already verified' });
    }

    // Generate verification hash
    const verificationHash = generateVerificationHash(certificate.hash, certificate.userId.toString());

    // Verify on blockchain
    // Note: The smart contract requires admin (deployer) to verify
    // The backend uses the deployer account automatically
    let blockchainTxHash = null;
    let blockchainVerified = false;

    try {
      const contract = getContract();
      const account = getAccount(); // This is the deployer/admin account

      // Verify on blockchain (only admin/deployer can do this)
      const tx = await contract.methods
        .verifyCertificate(certificate.hash)
        .send({ from: account, gas: 200000 });

      blockchainTxHash = tx.transactionHash;
      blockchainVerified = true;
      console.log('Certificate verified on blockchain:', certificate.hash);
    } catch (blockchainError) {
      console.error('Blockchain verification error:', blockchainError.message);
      // Continue with database verification even if blockchain fails
      // This allows verification to work even if blockchain is temporarily unavailable
    }

    // Update certificate in database
    certificate.verified = true;
    certificate.verifiedAt = new Date();
    await certificate.save();

    // Create verification record
    const verification = await Verification.create({
      certificateId: certificate._id,
      userId: certificate.userId,
      verifierId: req.userId,
      nfcTagId,
      verificationHash,
      blockchainTxHash,
      status: 'verified',
      notes,
    });

    await createAuditLog('verify', req.userId, 'verification', verification._id, req);

    res.json({
      message: 'Certificate verified successfully',
      verification,
      certificate,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getVerificationByHash = async (req, res) => {
  try {
    const { hash } = req.params;

    if (!hash) {
      return res.status(400).json({ error: 'Hash parameter is required' });
    }

    console.log(`Verification request for hash: ${hash}`);

    // Try to find by hash first
    let certificate = await Certificate.findOne({ hash });
    
    if (certificate) {
      console.log(`Found certificate by stored hash: ${certificate._id}`);
    }
    
    // If not found by hash, try certificate number (for public verification)
    if (!certificate && hash.length < 64) {
      certificate = await Certificate.findOne({ certificateNumber: hash });
      if (certificate) {
        console.log(`Found certificate by certificate number: ${certificate._id}`);
      }
    }
    
    // If still not found, try RFID tag ID (for NFC/RFID verification)
    if (!certificate) {
      const cleanHash = hash.toString().toUpperCase().trim().replace(/[^0-9A-F]/g, '');
      
      // Try exact match first
      certificate = await Certificate.findOne({ rfidTagId: cleanHash });
      if (certificate) {
        console.log(`Found certificate by RFID tag ID (exact): ${certificate._id}`);
      }
      
      // Try first 10 characters if longer
      if (!certificate && cleanHash.length > 10) {
        certificate = await Certificate.findOne({ rfidTagId: cleanHash.substring(0, 10) });
        if (certificate) {
          console.log(`Found certificate by RFID tag ID (first 10 chars): ${certificate._id}`);
        }
      }
      
      // Try flexible matching
      if (!certificate) {
        const allCerts = await Certificate.find({ rfidTagId: { $exists: true, $ne: null } });
        for (const cert of allCerts) {
          if (cert.rfidTagId) {
            const storedTag = cert.rfidTagId.toString().toUpperCase().trim().replace(/[^0-9A-F]/g, '');
            if (cleanHash === storedTag || 
                cleanHash.startsWith(storedTag) || 
                storedTag.startsWith(cleanHash) ||
                (cleanHash.length >= 10 && storedTag.length >= 10 && cleanHash.substring(0, 10) === storedTag.substring(0, 10))) {
              certificate = await Certificate.findById(cert._id);
              console.log(`Found certificate by RFID tag ID (flexible match): ${certificate._id}`);
              break;
            }
          }
        }
      }
    }

    // If still not found and hash is 64 chars (SHA-256), try to find by file hash
    // This handles cases where file might have been re-uploaded or processed differently
    if (!certificate && hash.length === 64) {
      try {
        // Try finding by checking if any certificate's file matches this hash
        const certificatesWithFiles = await Certificate.find({ 
          fileUrl: { $exists: true, $ne: null } 
        });
        
        console.log(`Searching ${certificatesWithFiles.length} certificates with files for hash: ${hash}`);
        
        for (const cert of certificatesWithFiles) {
          try {
            if (!cert.fileUrl) continue;
            
            // Handle both absolute and relative paths
            let filePath;
            if (cert.fileUrl.startsWith('/')) {
              filePath = path.join(__dirname, '../..', cert.fileUrl);
            } else {
              filePath = path.join(__dirname, '../../', cert.fileUrl);
            }
            
            if (fs.existsSync(filePath)) {
              const fileBuffer = fs.readFileSync(filePath);
              const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
              console.log(`Checking certificate ${cert._id}: stored hash=${cert.hash}, file hash=${fileHash.substring(0, 16)}..., search hash=${hash.substring(0, 16)}...`);
              if (fileHash === hash) {
                certificate = cert;
                console.log(`Found certificate by file hash: ${cert._id}`);
                break;
              }
            } else {
              console.log(`File not found at path: ${filePath} for certificate ${cert._id}`);
            }
          } catch (err) {
            console.error(`Error checking file hash for certificate ${cert._id}:`, err.message);
            // Continue to next certificate
          }
        }
      } catch (err) {
        console.error('Error in file hash search:', err.message);
        // Don't fail the request, just log the error
      }
    }

    if (!certificate) {
      console.log(`Certificate not found for hash: ${hash}`);
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Check blockchain
    let blockchainData = null;
    try {
      const contract = getContract();
      if (contract) {
        const rawBlockchainData = await contract.methods.getCertificate(certificate.hash).call();
        console.log('Blockchain data retrieved:', rawBlockchainData ? 'Yes' : 'No');
        
        // Convert BigInt values to numbers/strings for JSON serialization
        if (rawBlockchainData) {
          blockchainData = {
            hash: rawBlockchainData.hash || rawBlockchainData[0] || '',
            owner: rawBlockchainData.owner || rawBlockchainData[1] || '',
            timestamp: toNumber(rawBlockchainData.timestamp || rawBlockchainData[2]),
            verified: rawBlockchainData.verified !== undefined ? rawBlockchainData.verified : (rawBlockchainData[3] !== undefined ? rawBlockchainData[3] : false),
            certificateType: rawBlockchainData.certificateType || rawBlockchainData[4] || '',
          };
        }
      } else {
        console.warn('Blockchain contract not available');
      }
    } catch (error) {
      console.error('Blockchain query error:', error.message);
      // Don't fail the request if blockchain is unavailable
    }

    // Get verification record (optional)
    let verification = null;
    try {
      verification = await Verification.findOne({ certificateId: certificate._id })
        .populate('certificateId')
        .populate('userId', 'firstName lastName email')
        .populate('verifierId', 'firstName lastName email');
    } catch (err) {
      console.error('Error fetching verification record:', err.message);
      // Verification record is optional, continue without it
    }

    // Prepare response data, ensuring no BigInt values
    const responseData = {
      certificate: certificate ? certificate.toObject ? certificate.toObject() : certificate : null,
      verification: verification ? (verification.toObject ? verification.toObject() : verification) : null,
      blockchainData,
    };

    // Convert any remaining BigInt values to strings/numbers
    const jsonString = JSON.stringify(responseData, (key, value) => {
      if (typeof value === 'bigint') {
        return value.toString();
      }
      return value;
    });

    res.json(JSON.parse(jsonString));
  } catch (error) {
    console.error('Error in getVerificationByHash:', error);
    
    // Ensure error response doesn't contain BigInt either
    const errorResponse = {
      error: error.message || 'Internal server error',
    };
    
    if (process.env.NODE_ENV === 'development') {
      errorResponse.details = error.stack;
    }
    
    res.status(500).json(errorResponse);
  }
};

