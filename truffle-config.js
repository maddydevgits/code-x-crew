require('dotenv').config();
const path = require('path');

module.exports = {
  contracts_build_directory: path.join(__dirname, 'backend/blockchain/build/contracts'),
  contracts_directory: path.join(__dirname, 'contracts'),
  migrations_directory: path.join(__dirname, 'migrations'),

  networks: {
    development: {
      host: '127.0.0.1',
      port: 7545,
      network_id: '*', // Match any network id
      gas: 6721975,
      gasPrice: 20000000000, // 20 gwei
    },
    ganache: {
      host: '127.0.0.1',
      port: 7545,
      network_id: 5777, // Ganache default network ID
      gas: 6721975,
      gasPrice: 20000000000,
    },
  },

  compilers: {
    solc: {
      version: '0.8.19',
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
        evmVersion: 'london',
      },
    },
  },

  mocha: {
    timeout: 100000,
  },
};

