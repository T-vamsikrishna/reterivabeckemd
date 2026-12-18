const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  itemType: { type: String, enum: ['Lost', 'Found'], required: true },
  imageUrl: { 
    type: String, 
    default: 'https://via.placeholder.com/300?text=No+Image+Available' 
  },
  userContact: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Item', itemSchema);