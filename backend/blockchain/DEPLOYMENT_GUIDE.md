# Smart Contract Deployment Guide

This guide will help you compile and deploy the VerificationContract to Ganache.

## Prerequisites

1. **Ganache running** on `http://localhost:8545`
2. **Node.js** installed
3. **Compiled contract bytecode**

## Step 1: Compile the Contract

Choose one of the following methods to compile the contract:

### Method 1: Using solc (Simple)

```bash
# Install solc globally
npm install -g solc

# Navigate to the blockchain directory
cd backend/blockchain

# Compile the contract
solcjs --bin --abi --optimize smartContract.sol

# This creates:
# - smartContract_sol_VerificationContract.bin (bytecode)
# - smartContract_sol_VerificationContract.abi (ABI)
```

### Method 2: Using Remix IDE (Recommended for beginners)

1. Go to https://remix.ethereum.org
2. Create a new file `VerificationContract.sol`
3. Copy the content from `smartContract.sol`
4. Select Solidity compiler (version 0.8.19 or compatible)
5. Click "Compile smartContract.sol"
6. After compilation:
   - Go to "Solidity Compiler" tab
   - Click "ABI" to copy the ABI (already in contractABI.json)
   - Click "Bytecode" to copy the bytecode

### Method 3: Using Hardhat

```bash
# Install Hardhat
npm install --save-dev hardhat

# Initialize Hardhat (if not already done)
npx hardhat init

# Create contracts directory and copy smartContract.sol
mkdir -p contracts
cp backend/blockchain/smartContract.sol contracts/

# Compile
npx hardhat compile

# The compiled contract will be in artifacts/contracts/
```

## Step 2: Prepare Bytecode File

After compilation, create or update `contractBytecode.json`:

```json
{
  "bytecode": "0x608060405234801561001057600080fd5b50..."
}
```

**Important:** 
- The bytecode should start with `0x`
- Copy the FULL bytecode (not just the deployed bytecode)
- Remove any newlines or spaces

### If using solc:
```bash
# Read the .bin file and create JSON
echo '{"bytecode":"0x' > contractBytecode.json
cat smartContract_sol_VerificationContract.bin | tr -d '\n' >> contractBytecode.json
echo '"}' >> contractBytecode.json
```

### If using Remix:
1. Copy the bytecode from Remix
2. Create `contractBytecode.json`:
```json
{
  "bytecode": "0x<paste-your-bytecode-here>"
}
```

### If using Hardhat:
The bytecode is in `artifacts/contracts/smartContract.sol/VerificationContract.json`
Copy the `bytecode` field (not `deployedBytecode`)

## Step 3: Deploy the Contract

```bash
# Make sure Ganache is running
# Then run the deployment script
npm run deploy-contract

# Or directly:
node backend/blockchain/deploy.js
```

## Step 4: Verify Deployment

After successful deployment:

1. ✅ Contract address will be saved to `.env` automatically
2. ✅ Contract address will be saved to `contractAddress.json`
3. ✅ You'll see verification output showing:
   - Contract address
   - Total certificates (should be 0)
   - Admin address

## Troubleshooting

### Error: "Contract bytecode not found"
- Make sure you've compiled the contract
- Check that `contractBytecode.json` exists and has valid JSON
- Verify the bytecode starts with `0x`

### Error: "Cannot connect to Ganache"
- Make sure Ganache is running
- Check that RPC URL in `.env` matches Ganache (usually `http://localhost:8545`)
- Verify Ganache network ID is 5777 (default)

### Error: "Deployer account has no balance"
- Ganache accounts should be pre-funded
- If using a custom Ganache setup, make sure accounts have ETH

### Error: "Gas estimation failed"
- The contract might be too large
- Try increasing gas limit in deploy.js
- Check that the bytecode is correct

## Manual Deployment (Alternative)

If the script doesn't work, you can deploy manually using Web3.js:

```javascript
const { Web3 } = require('web3');
const fs = require('fs');

const web3 = new Web3('http://localhost:8545');
const accounts = await web3.eth.getAccounts();

const abi = JSON.parse(fs.readFileSync('contractABI.json'));
const bytecode = JSON.parse(fs.readFileSync('contractBytecode.json')).bytecode;

const contract = new web3.eth.Contract(abi);
const deployed = await contract.deploy({ data: bytecode })
  .send({ from: accounts[0], gas: 3000000 });

console.log('Contract address:', deployed.options.address);
```

## Next Steps

After successful deployment:

1. The contract address is automatically added to `.env`
2. Restart your Node.js server
3. The contract will be automatically loaded on server start
4. Start registering certificates!

