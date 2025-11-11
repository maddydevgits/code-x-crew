const Certificate = require('../models/Certificate');
const { getContract } = require('../blockchain/connect');
const { toNumber } = require('../utils/bigIntConverter');

// Store for SSE clients
const sseClients = new Set();

// Store last scanned tag
let lastScannedTag = null;

// Add SSE client
function addSSEClient(res) {
  sseClients.add(res);
  
  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Connected to RFID scanner' })}\n\n`);
  
  // Send last scanned tag if available
  if (lastScannedTag) {
    res.write(`data: ${JSON.stringify({ type: 'scan', ...lastScannedTag })}\n\n`);
  }
  
  // Remove client on close
  res.on('close', () => {
    sseClients.delete(res);
  });
}

// Broadcast scan to all connected clients
function broadcastScan(tagId, verificationData) {
  const scanData = {
    type: 'scan',
    tagId,
    timestamp: new Date().toISOString(),
    verificationData,
  };
  
  lastScannedTag = scanData;
  
  const message = `data: ${JSON.stringify(scanData)}\n\n`;
  
  sseClients.forEach((client) => {
    try {
      client.write(message);
    } catch (error) {
      console.error('Error sending SSE message:', error);
      sseClients.delete(client);
    }
  });
}

// Handle RFID scan from ESP32
exports.handleRFIDScan = async (req, res) => {
  try {
    const { tagId } = req.body;
    
    if (!tagId) {
      return res.status(400).json({ error: 'Tag ID is required' });
    }
    
    // Clean and normalize tag ID
    let cleanTagId = tagId.toString().trim().toUpperCase();
    
    // Remove any non-hexadecimal characters
    cleanTagId = cleanTagId.replace(/[^0-9A-F]/g, '');
    
    console.log(`RFID scan received from ESP32:`);
    console.log(`  Original: "${tagId}" (length: ${tagId.length})`);
    console.log(`  Cleaned: "${cleanTagId}" (length: ${cleanTagId.length})`);
    
    // Try to find certificate with exact match first
    let certificate = await Certificate.findOne({ 
      rfidTagId: cleanTagId 
    }).populate('userId', 'firstName lastName email');
    
    // If not found and tag is longer than 10 chars, try first 10 characters
    if (!certificate && cleanTagId.length > 10) {
      const shortTagId = cleanTagId.substring(0, 10);
      console.log(`  Trying short version: "${shortTagId}"`);
      certificate = await Certificate.findOne({ 
        rfidTagId: shortTagId 
      }).populate('userId', 'firstName lastName email');
      if (certificate) {
        console.log(`  Found with short version!`);
      }
    }
    
    // If still not found, try matching any part of stored RFID tag
    if (!certificate) {
      console.log(`  Trying partial/flexible match...`);
      const allCerts = await Certificate.find({ rfidTagId: { $exists: true, $ne: null } });
      console.log(`  Found ${allCerts.length} certificates with RFID tags`);
      
      for (const cert of allCerts) {
        if (cert.rfidTagId) {
          const storedTag = cert.rfidTagId.toString().toUpperCase().trim().replace(/[^0-9A-F]/g, '');
          console.log(`    Checking stored tag: "${storedTag}" (length: ${storedTag.length})`);
          
          // Multiple matching strategies:
          // 1. Exact match
          if (cleanTagId === storedTag) {
            console.log(`    ✓ Exact match found!`);
            certificate = await Certificate.findById(cert._id).populate('userId', 'firstName lastName email');
            break;
          }
          
          // 2. Received tag is prefix of stored tag
          if (storedTag.startsWith(cleanTagId)) {
            console.log(`    ✓ Prefix match found! (received is prefix of stored)`);
            certificate = await Certificate.findById(cert._id).populate('userId', 'firstName lastName email');
            break;
          }
          
          // 3. Stored tag is prefix of received tag
          if (cleanTagId.startsWith(storedTag)) {
            console.log(`    ✓ Prefix match found! (stored is prefix of received)`);
            certificate = await Certificate.findById(cert._id).populate('userId', 'firstName lastName email');
            break;
          }
          
          // 4. Try first 10 characters of both
          const received10 = cleanTagId.substring(0, 10);
          const stored10 = storedTag.substring(0, 10);
          if (received10 === stored10 && received10.length === 10) {
            console.log(`    ✓ First 10 chars match!`);
            certificate = await Certificate.findById(cert._id).populate('userId', 'firstName lastName email');
            break;
          }
        }
      }
    }
    
    if (certificate) {
      console.log(`  ✓ Certificate found: ${certificate._id}`);
      console.log(`  Stored RFID Tag ID: "${certificate.rfidTagId}"`);
    } else {
      console.log(`  ✗ Certificate not found for tag: "${cleanTagId}"`);
    }
    
    let blockchainData = null;
    let verification = null;
    
    if (certificate) {
      // Get blockchain data
      try {
        const contract = getContract();
        if (contract) {
          const rawBlockchainData = await contract.methods.getCertificate(certificate.hash).call();
          
          if (rawBlockchainData) {
            blockchainData = {
              hash: rawBlockchainData.hash || rawBlockchainData[0] || '',
              owner: rawBlockchainData.owner || rawBlockchainData[1] || '',
              timestamp: toNumber(rawBlockchainData.timestamp || rawBlockchainData[2]),
              verified: rawBlockchainData.verified !== undefined ? rawBlockchainData.verified : (rawBlockchainData[3] !== undefined ? rawBlockchainData[3] : false),
              certificateType: rawBlockchainData.certificateType || rawBlockchainData[4] || '',
            };
          }
        }
      } catch (error) {
        console.error('Blockchain query error:', error.message);
      }
      
      // Get verification record
      try {
        const Verification = require('../models/Verification');
        verification = await Verification.findOne({ certificateId: certificate._id })
          .populate('certificateId')
          .populate('userId', 'firstName lastName email')
          .populate('verifierId', 'firstName lastName email');
      } catch (err) {
        console.error('Error fetching verification record:', err.message);
      }
    }
    
    const verificationData = {
      certificate: certificate ? certificate.toObject ? certificate.toObject() : certificate : null,
      verification: verification ? (verification.toObject ? verification.toObject() : verification) : null,
      blockchainData,
    };
    
    // Broadcast to all connected SSE clients (scan.html)
    broadcastScan(tagId, verificationData);
    
    // Return response to ESP32
    res.json({
      success: true,
      tagId,
      found: !!certificate,
      message: certificate ? 'Certificate found' : 'Certificate not found',
      verificationData,
    });
    
  } catch (error) {
    console.error('Error handling RFID scan:', error);
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      success: false,
    });
  }
};

// SSE endpoint for real-time updates
exports.sseEndpoint = (req, res) => {
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Cache-Control');
  
  // Add client
  addSSEClient(res);
  
  // Send keep-alive ping every 30 seconds
  const keepAlive = setInterval(() => {
    try {
      res.write(`: keep-alive\n\n`);
    } catch (error) {
      clearInterval(keepAlive);
      sseClients.delete(res);
    }
  }, 30000);
  
  // Clean up on close
  req.on('close', () => {
    clearInterval(keepAlive);
    sseClients.delete(res);
  });
};

// Get last scanned tag (for polling fallback)
exports.getLastScan = (req, res) => {
  res.json({
    lastScan: lastScannedTag,
  });
};

// Debug endpoint to list all RFID tags (for troubleshooting)
exports.listAllRfidTags = async (req, res) => {
  try {
    const certificates = await Certificate.find({ 
      rfidTagId: { $exists: true, $ne: null } 
    }).select('rfidTagId title issuer certificateType').lean();
    
    res.json({
      count: certificates.length,
      tags: certificates.map(cert => ({
        rfidTagId: cert.rfidTagId,
        rfidTagIdLength: cert.rfidTagId ? cert.rfidTagId.length : 0,
        title: cert.title,
        issuer: cert.issuer,
        type: cert.certificateType,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

