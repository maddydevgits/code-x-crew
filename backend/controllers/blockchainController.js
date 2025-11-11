const { getContract, getWeb3 } = require('../blockchain/connect');
const Certificate = require('../models/Certificate');
const { toNumber, convertTransaction, convertBlockchainData } = require('../utils/bigIntConverter');

exports.getBlockchainStatus = async (req, res) => {
  try {
    const web3 = getWeb3();
    const contract = getContract();

    const blockNumber = await web3.eth.getBlockNumber();
    const networkId = await web3.eth.net.getId();
    const totalCertificates = await contract.methods.totalCertificates().call();

    res.json({
      connected: true,
      blockNumber: toNumber(blockNumber),
      networkId: toNumber(networkId),
      totalCertificates: toNumber(totalCertificates),
    });
  } catch (error) {
    res.status(500).json({
      connected: false,
      error: error.message,
    });
  }
};

exports.verifyOnBlockchain = async (req, res) => {
  try {
    const { hash } = req.params;

    const contract = getContract();
    const exists = await contract.methods.certificateExists(hash).call();

    if (!exists) {
      return res.status(404).json({ error: 'Certificate not found on blockchain' });
    }

    const certificateData = await contract.methods.getCertificate(hash).call();

    res.json({
      exists: true,
      certificate: {
        hash: certificateData.hash,
        owner: certificateData.owner,
        timestamp: toNumber(certificateData.timestamp),
        verified: certificateData.verified,
        certificateType: certificateData.certificateType,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCertificateProof = async (req, res) => {
  try {
    const { hash } = req.params;

    // Get from database
    const certificate = await Certificate.findOne({ hash });
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Get from blockchain
    const contract = getContract();
    const web3 = getWeb3();

    const blockchainData = await contract.methods.getCertificate(hash).call();
    const tx = await web3.eth.getTransaction(certificate.blockchainTxHash);

    res.json({
      certificate: {
        id: certificate._id,
        hash: certificate.hash,
        title: certificate.title,
        issuer: certificate.issuer,
        issueDate: certificate.issueDate,
      },
      blockchain: {
        exists: true,
        owner: blockchainData.owner,
        timestamp: toNumber(blockchainData.timestamp),
        verified: blockchainData.verified,
        transactionHash: certificate.blockchainTxHash,
        // blockNumber can be retrieved from transaction receipt if needed
        transactionDetails: convertTransaction(tx),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

