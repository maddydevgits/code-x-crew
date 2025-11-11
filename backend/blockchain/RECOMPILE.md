# How to Fix "Invalid Opcode" Error

The "invalid opcode" error means your bytecode was compiled with an incompatible Solidity/EVM version.

## Quick Fix: Recompile with Remix IDE

1. **Go to Remix**: https://remix.ethereum.org

2. **Create the contract**:
   - Click "File Explorer" → Create new file: `VerificationContract.sol`
   - Copy content from `smartContract.sol`

3. **Compile**:
   - Click "Solidity Compiler" (left sidebar)
   - Select compiler version: **0.8.19** or **0.8.20** (latest stable)
   - Click "Compile VerificationContract.sol"
   - Make sure compilation is successful (green checkmark)

4. **Get the bytecode**:
   - After compilation, click "Compilation Details" button
   - Scroll to "BYTECODE" section
   - Copy the **"object"** field (very long hex string starting with `0x60806040...`)

5. **Update contractBytecode.json**:
   ```json
   {
     "bytecode": "0x608060405234801561001057600080fd5b50..."
   }
   ```
   (Paste the full bytecode here)

6. **Deploy again**:
   ```bash
   node backend/blockchain/deploy.js
   ```

## Alternative: Recompile with solc

If you have solc installed:

```bash
cd backend/blockchain

# Install latest solc (if needed)
npm install -g solc

# Recompile with latest version
solcjs --bin --abi --optimize smartContract.sol

# This creates: smartContract_sol_VerificationContract.bin
# The deploy script will automatically use this file
```

## Why This Happens

- Older Solidity versions use opcodes that newer EVM versions don't support
- Ganache uses a specific EVM version
- The bytecode must match the EVM version

## Verify Ganache Settings

Make sure Ganache is using:
- **EVM Version**: Latest (Istanbul, Berlin, or London)
- **Network ID**: 5777 (default)
- **Chain ID**: 1337 (default)

You can check/change this in Ganache settings.

