const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/arshad_ecommerce')
  .then(async () => {
    const result = await User.updateOne({ email: 'test@arshad.com' }, { role: 'admin' });
    console.log('Update result:', result);
    mongoose.disconnect();
  })
  .catch(err => console.error(err));
