const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const blockchainConfig = require('../config/blockchainConfig');

/**
 * Deploy contract using Truffle
 */
const deployContract = async () => {
  try {
    console.log('🚀 Starting contract deployment with Truffle...\n');

    // Check if Truffle is installed
    try {
      execSync('truffle --version', { stdio: 'ignore' });
    } catch (error) {
      console.error('❌ Truffle is not installed.');
      console.error('\n📦 Install Truffle:');
      console.error('   npm install -g truffle');
      console.error('   or');
      console.error('   npm install --save-dev truffle\n');
      throw new Error('Truffle not found');
    }

    // Check if Ganache is running
    const { Web3 } = require('web3');
    const web3 = new Web3(blockchainConfig.rpcUrl);
    
    try {
      const isConnected = await web3.eth.net.isListening();
      if (!isConnected) {
        throw new Error('Cannot connect to Ganache');
      }
      console.log('✅ Connected to Ganache\n');
    } catch (error) {
      console.error('❌ Cannot connect to Ganache.');
      console.error('   Make sure Ganache is running on', blockchainConfig.rpcUrl);
      throw error;
    }

    // Compile contracts
    console.log('📦 Compiling contracts...');
    try {
      execSync('truffle compile', { 
        stdio: 'inherit',
        cwd: path.join(__dirname, '../..')
      });
      console.log('✅ Contracts compiled successfully\n');
    } catch (error) {
      console.error('❌ Compilation failed');
      throw error;
    }

    // Deploy contracts
    console.log('📤 Deploying contracts to Ganache...');
    try {
      execSync('truffle migrate --network ganache', {
        stdio: 'inherit',
        cwd: path.join(__dirname, '../..')
      });
      console.log('✅ Contracts deployed successfully\n');
    } catch (error) {
      console.error('❌ Deployment failed');
      throw error;
    }

    // Get contract address from artifacts
    const artifactsPath = path.join(__dirname, 'build/contracts/VerificationContract.json');
    if (fs.existsSync(artifactsPath)) {
      const artifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf8'));
      const networks = artifact.networks || {};
      
      // Find the deployed network
      const networkId = Object.keys(networks).find(id => networks[id].address) || Object.keys(networks)[0];
      const deployedAddress = networks[networkId]?.address;

      if (deployedAddress) {
        console.log('📍 Contract Address:', deployedAddress);
        console.log('📍 Network ID:', networkId, '\n');

        // Save contract address to file
        const addressPath = path.join(__dirname, 'contractAddress.json');
        fs.writeFileSync(addressPath, JSON.stringify({ 
          address: deployedAddress,
          networkId: networkId,
          deployedAt: new Date().toISOString()
        }, null, 2));
        console.log('💾 Contract address saved to:', addressPath, '\n');

        // Update .env file if it exists
        const envPath = path.join(__dirname, '../..', '.env');
        if (fs.existsSync(envPath)) {
          let envContent = fs.readFileSync(envPath, 'utf8');
          if (envContent.includes('CONTRACT_ADDRESS=')) {
            envContent = envContent.replace(
              /CONTRACT_ADDRESS=.*/,
              `CONTRACT_ADDRESS=${deployedAddress}`
            );
          } else {
            envContent += `\nCONTRACT_ADDRESS=${deployedAddress}\n`;
          }
          fs.writeFileSync(envPath, envContent);
          console.log('✅ Updated .env file with contract address\n');
        }

        // Verify deployment
        console.log('🔍 Verifying deployment...');
        const contract = new web3.eth.Contract(artifact.abi, deployedAddress);
        const totalCertificates = await contract.methods.totalCertificates().call();
        const admin = await contract.methods.admin().call();
        console.log(`✅ Total certificates: ${totalCertificates}`);
        console.log(`✅ Admin address: ${admin}`);
        console.log(`✅ Matches deployer: ${admin.toLowerCase() === (await web3.eth.getAccounts())[0].toLowerCase()}\n`);

        console.log('🎉 Deployment complete!\n');
        console.log('📝 Next steps:');
        console.log('   1. The contract address has been saved to .env');
        console.log('   2. Restart your server to load the new contract address');
        console.log('   3. Start using the blockchain features!\n');

        return {
          address: deployedAddress,
          networkId: networkId,
        };
      }
    }

    console.log('⚠️  Could not find contract address in artifacts');
    return null;

  } catch (error) {
    console.error('\n❌ Deployment error:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
};

// Run deployment if called directly
if (require.main === module) {
  deployContract()
    .then((result) => {
      if (result) {
        console.log('Deployment result:', result);
      }
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = deployContract;
