const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
    
    // Delete existing demo admin if it exists
    await User.deleteMany({ email: 'admin@demo.com' });

    // Passing PLAIN TEXT because the User model's pre-save hook will hash it
    await User.create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'admin123',
      role: 'admin',
    });

    console.log('Admin account created with plain text (auto-hashed by model): admin@demo.com / admin123');
  } catch (error) {
    console.error('Error creating admin:', error.message);
  } finally {
    mongoose.disconnect();
  }
};

createAdmin();
