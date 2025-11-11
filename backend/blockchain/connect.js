const { Web3 } = require('web3');
const path = require('path');
const fs = require('fs');
const blockchainConfig = require('../config/blockchainConfig');

let web3;
let contract;
let account;
let contractAddress = null;

/**
 * Get contract address from Truffle artifacts or config
 */
const findContractAddress = () => {
  // First, try from config (.env)
  if (blockchainConfig.contractAddress) {
    return blockchainConfig.contractAddress;
  }

  // Try to load from Truffle artifacts
  const artifactsPath = path.join(__dirname, 'build/contracts/VerificationContract.json');
  if (fs.existsSync(artifactsPath)) {
    try {
      const artifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf8'));
      // Get address from the network (Ganache network ID is 5777)
      const networkId = '5777';
      if (artifact.networks && artifact.networks[networkId]) {
        return artifact.networks[networkId].address;
      }
      // Try to find any network address
      const networks = Object.keys(artifact.networks || {});
      if (networks.length > 0) {
        return artifact.networks[networks[0]].address;
      }
    } catch (error) {
      console.warn('Could not read Truffle artifact:', error.message);
    }
  }

  // Try to load from saved file (fallback)
  const addressPath = path.join(__dirname, 'contractAddress.json');
  if (fs.existsSync(addressPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(addressPath, 'utf8'));
      if (data.address) {
        return data.address;
      }
    } catch (error) {
      console.warn('Could not read contract address file:', error.message);
    }
  }

  return null;
};

/**
 * Load contract from Truffle artifacts
 */
const loadContractFromArtifacts = () => {
  const artifactsPath = path.join(__dirname, 'build/contracts/VerificationContract.json');
  
  if (!fs.existsSync(artifactsPath)) {
    throw new Error('Truffle artifacts not found. Please run: npm run compile && npm run migrate');
  }

  const artifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf8'));
  return artifact;
};

/**
 * Initialize Web3 connection to Ganache
 */
const connectBlockchain = async () => {
  try {
    web3 = new Web3(blockchainConfig.rpcUrl);
    
    // Check connection
    const isConnected = await web3.eth.net.isListening();
    if (!isConnected) {
      throw new Error('Cannot connect to blockchain network');
    }

    // Get accounts from Ganache
    const accounts = await web3.eth.getAccounts();
    if (accounts.length === 0) {
      throw new Error('No accounts found in Ganache');
    }

    account = accounts[0];
    console.log('Connected to blockchain. Using account:', account);

    // Load contract if address is available
    contractAddress = findContractAddress();
    if (contractAddress) {
      await loadContract(contractAddress);
    } else {
      console.warn('⚠️  Contract address not found. Deploy contract first using: npm run deploy-contract');
    }

    return { web3, account, contractAddress };
  } catch (error) {
    console.error('Blockchain connection error:', error.message);
    throw error;
  }
};

/**
 * Load deployed contract
 */
const loadContract = async (address = null) => {
  try {
    const addr = address || findContractAddress();
    if (!addr) {
      throw new Error('Contract address not provided');
    }

    // Load from Truffle artifacts
    const artifact = loadContractFromArtifacts();
    contract = new web3.eth.Contract(artifact.abi, addr);
    contractAddress = addr;
    
    console.log('Contract loaded at:', addr);
  } catch (error) {
    console.error('Error loading contract:', error.message);
    throw error;
  }
};

/**
 * Get Web3 instance
 */
const getWeb3 = () => {
  if (!web3) {
    throw new Error('Blockchain not connected. Call connectBlockchain() first.');
  }
  return web3;
};

/**
 * Get contract instance
 */
const getContract = () => {
  if (!contract) {
    throw new Error('Contract not loaded. Deploy contract first using: npm run deploy-contract');
  }
  return contract;
};

/**
 * Get current account
 */
const getAccount = () => {
  return account;
};

/**
 * Get contract address (exported function)
 */
const getContractAddress = () => {
  return contractAddress || findContractAddress();
};

module.exports = {
  connectBlockchain,
  loadContract,
  getWeb3,
  getContract,
  getAccount,
  getContractAddress,
  loadContractFromArtifacts,
};
