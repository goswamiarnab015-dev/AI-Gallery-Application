const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  photoUrl: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: 'Untitled'
  },
  description: {
    type: String,
    default: ''
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  aiTags: {
    type: [String], // Python will fill this array later!
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model('Photo', photoSchema);