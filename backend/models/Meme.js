// backend/models/Meme.js
const mongoose = require('mongoose');

const memeSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true
  },
  topText: {
    type: String,
    default: ''
  },
  bottomText: {
    type: String,
    default: ''
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true  // CHAQUE MÈME DOIT APPARTENIR À UN UTILISATEUR
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  views: {
    type: Number,
    default: 0
  },
  isPublic: {
    type: Boolean,
    default: true  // PUBLIC OU PRIVÉ
  },
  tags: [String],
  template: {
    type: String,  // NOM DU TEMPLATE UTILISÉ
    default: 'custom'
  }
}, {
  timestamps: true
});

// Index pour les recherches
memeSchema.index({ tags: 1, createdAt: -1 });
memeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Meme', memeSchema);