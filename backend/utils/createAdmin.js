const User = require('../models/User');
const env = require('../config/env');

/**
 * Create admin user if it doesn't exist
 */
const createAdminUser = async () => {
  try {
    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: env.adminEmail });
    
    if (existingAdmin) {
      // Update role to admin if not already
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('✅ Updated existing user to admin:', env.adminEmail);
      } else {
        console.log('✅ Admin user already exists:', env.adminEmail);
      }
      return existingAdmin;
    }

    // Create new admin user
    const admin = await User.create({
      email: env.adminEmail,
      password: env.adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
    });

    console.log('✅ Admin user created successfully!');
    console.log('   Email:', env.adminEmail);
    console.log('   Password:', env.adminPassword);
    console.log('   ⚠️  Please change the password after first login!\n');

    return admin;
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    throw error;
  }
};

module.exports = createAdminUser;

