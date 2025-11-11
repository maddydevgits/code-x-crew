# Truffle Setup Guide

The blockchain integration has been refactored to use Truffle for better contract management, compilation, and deployment.

## Project Structure

```
background-verification-system/
├── contracts/
│   ├── Migrations.sol              # Truffle migration contract
│   └── VerificationContract.sol   # Main verification contract
├── migrations/
│   ├── 1_initial_migration.js     # Initial migration
│   └── 2_deploy_verification_contract.js  # Deploy verification contract
├── test/                           # Test files (optional)
├── truffle-config.js              # Truffle configuration
└── backend/blockchain/
    └── build/contracts/            # Compiled artifacts (auto-generated)
```

## Installation

1. **Install Truffle**:
   ```bash
   npm install
   ```
   This will install Truffle as a dev dependency.

   Or install globally:
   ```bash
   npm install -g truffle
   ```

## Usage

### Compile Contracts

```bash
npm run compile
# or
truffle compile
```

This compiles all contracts in the `contracts/` directory and creates artifacts in `backend/blockchain/build/contracts/`.

### Deploy Contracts

```bash
npm run deploy-contract
# or
truffle migrate --network ganache
```

This will:
1. Compile contracts (if needed)
2. Deploy to Ganache
3. Save contract address to `.env`
4. Create artifacts with deployment info

### Reset and Redeploy

```bash
npm run migrate:reset
# or
truffle migrate --reset --network ganache
```

### Run Tests

```bash
npm test
# or
truffle test
```

## Configuration

Truffle configuration is in `truffle-config.js`:

- **Networks**: Configured for Ganache (port 8545)
- **Compiler**: Solidity 0.8.19 with optimizer enabled
- **Artifacts**: Saved to `backend/blockchain/build/contracts/`

## Migration Files

Migrations are numbered and run in order:

1. `1_initial_migration.js` - Deploys Migrations contract (Truffle requirement)
2. `2_deploy_verification_contract.js` - Deploys VerificationContract

## Contract Artifacts

After compilation and deployment, Truffle creates JSON artifacts in `backend/blockchain/build/contracts/` containing:
- ABI
- Bytecode
- Deployment addresses per network
- Network information

The backend automatically loads these artifacts.

## Benefits of Truffle

1. **Better Compilation**: Automatic dependency resolution
2. **Migration System**: Track deployments across networks
3. **Artifact Management**: Structured contract metadata
4. **Network Management**: Easy switching between networks
5. **Testing Framework**: Built-in testing support
6. **Development Tools**: Console, debugger, etc.

## Troubleshooting

### "Truffle not found"
```bash
npm install --save-dev truffle
```

### "Cannot connect to Ganache"
- Make sure Ganache is running on port 8545
- Check network ID matches (5777 for Ganache)

### "Contract not found"
- Run `npm run compile` first
- Then run `npm run deploy-contract`

### Reset Everything
```bash
# Delete build artifacts
rm -rf backend/blockchain/build

# Recompile and redeploy
npm run compile
npm run deploy-contract
```

## Next Steps

1. Install dependencies: `npm install`
2. Start Ganache
3. Deploy: `npm run deploy-contract`
4. Start server: `npm start`

The contract address will be automatically loaded from Truffle artifacts!

