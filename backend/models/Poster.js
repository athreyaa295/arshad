const mongoose = require('mongoose');

const posterSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['sports', 'electronics', 'sunglasses', 'toys'],
  },
  imageUrl: {
    type: String,
    required: true,
  },
  dayType: {
    type: String,
    enum: ['odd', 'even'],
    required: true,
  },
  generationType: {
    type: String,
    enum: ['ai', 'manual'],
    default: 'ai',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  generatedDate: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

// Index for quick queries
posterSchema.index({ dayType: 1, category: 1, isActive: 1 });
posterSchema.index({ generationType: 1 });

module.exports = mongoose.model('Poster', posterSchema);
