const mongoose = require('mongoose');

// One document per user: all of that user's albums + which photo is in which album
const albumStoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    albums: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    assignments: {
      type: mongoose.Schema.Types.Mixed, // { [photoId]: albumId }
      default: {}
    }
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('AlbumStore', albumStoreSchema);