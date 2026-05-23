const mongoose = require('mongoose');

const goldRentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Optional for now if they guest rent
  },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  jewelryType: { type: String, required: true }, // e.g. Necklace, Bracelet
  occasion: { type: String, required: true },
  rentalDate: { type: Date, required: true },
  duration: { type: String, required: true }, // e.g. '3 Days', '1 Week'
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Completed', 'Cancelled'],
    default: 'Pending',
  },
  message: String,
}, { timestamps: true });

module.exports = mongoose.model('GoldRent', goldRentSchema);
