require('dotenv').config();

module.exports = {
  rpcUrl: process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:7545',
  contractAddress: process.env.CONTRACT_ADDRESS || '',
  privateKey: process.env.PRIVATE_KEY || '0x27a55423dd10fb78e400e265618f4b415e8826b81a81b6cd27a6f0d1ee93e891',
  networkId: 5777, // Ganache default network ID
};

