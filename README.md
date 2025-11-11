# Background Verification System

A blockchain-based certificate verification system with NFC/RFID integration, built with Node.js, Express, MongoDB, and Ethereum (Ganache).

## Features

- 🔐 **User Authentication** - Secure login and registration system
- 📜 **Certificate Management** - Register and manage certificates
- 🔗 **Blockchain Integration** - Store certificate hashes on Ethereum blockchain via Ganache
- 📱 **NFC/RFID Support** - Scan and verify certificates using NFC/RFID tags
- ✅ **Verification System** - Verify certificates with blockchain proof
- 👨‍💼 **Admin Panel** - Comprehensive admin dashboard for system management
- 📊 **Audit Logging** - Track all system activities
- 🎨 **Modern UI** - Beautiful, responsive interface built with Tailwind CSS

## Tech Stack

### Frontend
- HTML5
- Tailwind CSS (via CDN)
- Vanilla JavaScript
- Font Awesome Icons

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Web3.js (Ethereum integration)

### Blockchain
- Ganache (Local Ethereum blockchain)
- Solidity Smart Contracts
- Web3.js for blockchain interaction

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Ganache (for local blockchain)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   cd background-verification-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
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

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Start Ganache**
   - Open Ganache application
   - Create a new workspace or use default
   - Note the RPC URL (usually `http://localhost:8545`)
   - Copy a private key from one of the accounts

6. **Deploy Smart Contract**
   ```bash
   npm install
   npm run deploy-contract
   ```
   This uses Truffle to compile and deploy the contract to Ganache automatically.

7. **Start the server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

8. **Open the application**
   Navigate to `http://localhost:3000` in your browser

## Project Structure

```
background-verification-system/
├── index.html                      # Landing page
├── login.html                      # Login page
├── signup.html                     # Sign-up page
├── dashboard.html                  # User dashboard
├── scan.html                       # NFC/RFID scanning page
├── register-certificate.html       # Certificate registration
├── verify.html                     # Verification details
├── admin.html                      # Admin panel
│
├── assets/
│   ├── css/
│   │   ├── style.css               # Main stylesheet
│   │   ├── dashboard.css           # Dashboard styles
│   │   └── responsive.css          # Responsive styles
│   ├── js/
│   │   ├── main.js                 # Global JavaScript
│   │   ├── auth.js                 # Authentication logic
│   │   ├── dashboard.js            # Dashboard functionality
│   │   ├── scan.js                 # NFC/RFID scanning
│   │   ├── blockchain.js           # Blockchain operations
│   │   ├── certificate.js          # Certificate management
│   │   └── admin.js                # Admin panel
│   └── img/                        # Images and icons
│
├── backend/
│   ├── server.js                   # Express server
│   ├── routes/                     # API routes
│   ├── controllers/                # Request handlers
│   ├── models/                     # MongoDB models
│   ├── middleware/                 # Custom middleware
│   ├── blockchain/                 # Blockchain integration
│   ├── utils/                      # Utility functions
│   └── config/                     # Configuration files
│
├── database/
│   ├── schema.sql                  # SQL schema reference
│   └── mongo-schema.js             # MongoDB schema
│
├── uploads/                         # File uploads directory
├── package.json
├── .env                            # Environment variables
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Certificates
- `POST /api/certificates/register` - Register certificate
- `GET /api/certificates` - Get user's certificates
- `GET /api/certificates/:id` - Get certificate details
- `POST /api/certificates/verify` - Verify certificate
- `GET /api/certificates/verify/:hash` - Get verification by hash

### Blockchain
- `GET /api/blockchain/status` - Get blockchain status
- `GET /api/blockchain/verify/:hash` - Verify on blockchain
- `GET /api/blockchain/proof/:hash` - Get blockchain proof

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/certificates` - Get all certificates
- `GET /api/admin/verifications` - Get all verifications
- `GET /api/admin/audit-logs` - Get audit logs
- `PUT /api/admin/users/:userId/role` - Update user role
- `DELETE /api/admin/users/:userId` - Delete user

## Usage

### For Users

1. **Sign Up**: Create a new account
2. **Login**: Access your dashboard
3. **Register Certificate**: Upload and register certificates
4. **Scan NFC/RFID**: Use the scan page to verify certificates
5. **View Verification**: Check blockchain proof and verification status

### For Admins

1. **Login**: Use admin credentials
2. **Access Admin Panel**: Manage users, certificates, and verifications
3. **View Audit Logs**: Monitor system activities
4. **Verify Certificates**: Approve certificate verifications

## Blockchain Integration

The system uses Truffle and Ganache for blockchain development:

1. **Start Ganache** before running the application
2. **Deploy Smart Contract** using Truffle:
   ```bash
   npm run deploy-contract
   ```
3. The contract address is **automatically saved** to `.env` after deployment
4. Certificates are automatically registered on blockchain when created

### Truffle Commands

- `npm run compile` - Compile contracts
- `npm run migrate` - Deploy contracts
- `npm run deploy-contract` - Deploy to Ganache (compile + migrate)
- `npm run migrate:reset` - Reset and redeploy
- `npm test` - Run Truffle tests

See `backend/blockchain/TRUFFLE_SETUP.md` for detailed Truffle documentation.

## NFC/RFID Integration

The system supports NFC/RFID tag scanning:

- **Browser Support**: Uses Web NFC API (Chrome/Edge on Android)
- **Manual Input**: Fallback for manual tag ID entry
- **Simulation**: Development mode with simulated tag reads

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- CORS protection
- File upload restrictions
- Audit logging for all actions

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon for auto-reload on file changes.

### Environment Variables

Make sure to set up all required environment variables in `.env` file. See `.env.example` for reference.

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify MongoDB connection string format

### Blockchain Connection Issues
- Ensure Ganache is running on port 8545
- Check `BLOCKCHAIN_RPC_URL` in `.env`
- Verify contract address if contract is deployed

### File Upload Issues
- Ensure `uploads/` directory exists
- Check file size limits (5MB default)
- Verify file type restrictions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open an issue on the repository.

## Future Enhancements

- [ ] Multi-chain support (Polygon, BSC, etc.)
- [ ] IPFS integration for certificate storage
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] API rate limiting
- [ ] Certificate templates
- [ ] Batch verification
- [ ] Export/import functionality

