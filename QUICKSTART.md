# Quick Start Guide

## Prerequisites Setup

1. **Install Node.js** (if not already installed)
   ```bash
   node --version  # Should be v14 or higher
   ```

2. **Install MongoDB** (if not already installed)
   - Local: Download from https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

3. **Install Ganache**
   - Download from https://trufflesuite.com/ganache/
   - Install and launch the application

## Setup Steps

### 1. Install Dependencies
```bash
cd background-verification-system
npm install
```

### 2. Configure Environment
Create a `.env` file in the root directory:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/verification_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
BLOCKCHAIN_RPC_URL=http://localhost:8545
CONTRACT_ADDRESS=
PRIVATE_KEY=your-ganache-private-key-here
ADMIN_EMAIL=admin@verification.com
ADMIN_PASSWORD=admin123
```

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or if MongoDB is installed as a service, it may already be running
```

### 4. Start Ganache
- Open Ganache application
- Click "New Workspace" or use default
- Note the RPC Server URL (usually `http://localhost:8545`)
- Copy a private key from one of the accounts (click the key icon)
- Update `PRIVATE_KEY` in your `.env` file

### 5. Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

### 6. Access the Application
Open your browser and navigate to:
- Landing Page: `http://localhost:3000`
- Login: `http://localhost:3000/login.html`
- Sign Up: `http://localhost:3000/signup.html`

## First Time Setup

1. **Create an Admin Account** (Optional)
   - Sign up with the email specified in `ADMIN_EMAIL` in `.env`
   - Or manually update the user role in MongoDB to 'admin'

2. **Deploy Smart Contract** (Optional but Recommended)
   - The contract is in `backend/blockchain/smartContract.sol`
   - Use Hardhat, Truffle, or Remix to compile and deploy
   - Update `CONTRACT_ADDRESS` in `.env` after deployment
   - The contract ABI is already in `backend/blockchain/contractABI.json`

## Testing the Application

1. **Create a User Account**
   - Go to Sign Up page
   - Fill in the registration form
   - You'll be redirected to the dashboard

2. **Register a Certificate**
   - Click "Register Certificate" or go to `/register-certificate.html`
   - Fill in certificate details
   - Upload a file (optional)
   - Submit the form

3. **Scan NFC/RFID Tag**
   - Go to `/scan.html`
   - Click "Start Scan" (or enter tag ID manually)
   - View verification results

4. **Admin Panel**
   - Login with admin credentials
   - Access `/admin.html` to manage the system

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or check service status
- Verify `MONGODB_URI` in `.env` is correct
- Check MongoDB logs for errors

### Ganache Connection Error
- Ensure Ganache is running
- Check `BLOCKCHAIN_RPC_URL` matches Ganache's RPC URL
- Verify network ID matches (default: 5777)

### Port Already in Use
- Change `PORT` in `.env` to a different port (e.g., 3001)
- Or stop the process using port 3000

### File Upload Errors
- Ensure `uploads/` directory exists and has write permissions
- Check file size (max 5MB)
- Verify file type (PDF, JPG, PNG only)

## Development Mode

For development with auto-reload:
```bash
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize the UI with your branding
- Deploy to production (update environment variables)

