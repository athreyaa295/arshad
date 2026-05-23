const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
    const user = await User.findOne({ email: 'test@arshad.com' });
    if (user) {
      user.password = '123456';
      await user.save();
      console.log('Password reset successfully to 123456');
    } else {
      console.log('User test@arshad.com not found');
    }
  } catch (error) {
    console.error('Error resetting password:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

resetPassword();
