const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { connectBlockchain } = require('./blockchain/connect');
const env = require('./config/env');

// Import routes
const authRoutes = require('./routes/authRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const blockchainRoutes = require('./routes/blockchainRoutes');
const adminRoutes = require('./routes/adminRoutes');
const rfidRoutes = require('./routes/rfidRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.static(path.join(__dirname, '../')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rfid', rfidRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize database and blockchain
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Create admin user if it doesn't exist
    try {
      const createAdmin = require('./utils/createAdmin');
      await createAdmin();
    } catch (adminError) {
      console.warn('Admin user creation failed:', adminError.message);
      // Continue - admin can be created manually
    }

    // Connect to blockchain
    try {
      await connectBlockchain();
      console.log('Blockchain connected successfully');
    } catch (blockchainError) {
      console.warn('Blockchain connection failed:', blockchainError.message);
      console.warn('Application will continue without blockchain features');
    }

    // Start server
    const PORT = env.port;
    const HOST = '0.0.0.0'; // Listen on all network interfaces
    
    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Server accessible on all network interfaces (0.0.0.0:${PORT})`);
      console.log(`Environment: ${env.nodeEnv}`);
      
      // Display network IP addresses for ESP32 configuration
      const os = require('os');
      const networkInterfaces = os.networkInterfaces();
      console.log('\n=== Network IP Addresses (for ESP32 configuration) ===');
      Object.keys(networkInterfaces).forEach((interfaceName) => {
        networkInterfaces[interfaceName].forEach((iface) => {
          if (iface.family === 'IPv4' && !iface.internal) {
            console.log(`  ${interfaceName}: http://${iface.address}:${PORT}`);
          }
        });
      });
      console.log('========================================================\n');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

