// backend/controllers/memeController.js
const Meme = require('../models/Meme');
const fs = require('fs');
const path = require('path');

// RÉCUPÉRER TOUS LES MÈMES PUBLICS
exports.getMemes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    
    const query = { isPublic: true };
    
    if (req.query.userId) {
      query.user = req.query.userId;
    }
    
    if (req.query.tag) {
      query.tags = req.query.tag;
    }
    
    const memes = await Meme.find(query)
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Meme.countDocuments(query);
    
    res.json({
      memes,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (err) {
    console.error('Erreur récupération mèmes:', err);
    res.status(500).json({ error: err.message });
  }
};

// CRÉER UN MÈME
exports.createMeme = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucune image fournie' });
    }
    
    const imagePath = `/uploads/${req.file.filename}`;
    const { topText = '', bottomText = '', tags = '', template = 'custom', isPublic = 'true' } = req.body;
    
    const meme = new Meme({
      imageUrl: imagePath,
      topText,
      bottomText,
      user: req.user._id,
      tags: tags ? tags.split(',').filter(t => t.trim()) : [],
      template,
      isPublic: isPublic === 'true',
      likes: [],
      comments: []
    });
    
    await meme.save();
    await meme.populate('user', 'username');
    
    res.status(201).json(meme);
  } catch (err) {
    console.error('Erreur création mème:', err);
    res.status(500).json({ error: err.message });
  }
};

// RÉCUPÉRER LES MÈMES DE L'UTILISATEUR CONNECTÉ
exports.getMyMemes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;
    
    const memes = await Meme.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Meme.countDocuments({ user: req.user._id });
    
    res.json({
      memes,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (err) {
    console.error('Erreur récupération mes mèmes:', err);
    res.status(500).json({ error: err.message });
  }
};

// SUPPRIMER UN MÈME
exports.deleteMeme = async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    
    if (!meme) {
      return res.status(404).json({ message: 'Mème non trouvé' });
    }
    
    // Vérifier que l'utilisateur est le propriétaire
    if (meme.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé à supprimer ce mème' });
    }
    
    // Supprimer l'image du serveur
    const imagePath = path.join(__dirname, '..', meme.imageUrl);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
    
    await meme.deleteOne();
    res.json({ message: 'Mème supprimé avec succès' });
  } catch (err) {
    console.error('Erreur suppression:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// AIMER UN MÈME
exports.likeMeme = async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    
    if (!meme) {
      return res.status(404).json({ message: 'Mème non trouvé' });
    }
    
    // S'assurer que likes est un tableau
    if (!Array.isArray(meme.likes)) {
      meme.likes = [];
    }
    
    const userId = req.user._id.toString();
    const hasLiked = meme.likes.some(id => id.toString() === userId);
    
    if (hasLiked) {
      // Retirer le like
      meme.likes = meme.likes.filter(id => id.toString() !== userId);
    } else {
      // Ajouter le like
      meme.likes.push(userId);
    }
    
    await meme.save();
    
    // Retourner les données mises à jour
    res.json({ 
      likes: meme.likes.length,
      liked: !hasLiked,
      likesArray: meme.likes
    });
  } catch (err) {
    console.error('Erreur like:', err);
    res.status(500).json({ error: err.message });
  }
};

// AJOUTER UN COMMENTAIRE
exports.addComment = async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    
    if (!meme) {
      return res.status(404).json({ message: 'Mème non trouvé' });
    }
    
    // S'assurer que comments est un tableau
    if (!Array.isArray(meme.comments)) {
      meme.comments = [];
    }
    
    const newComment = {
      user: req.user._id,
      text: req.body.text,
      createdAt: new Date()
    };
    
    meme.comments.push(newComment);
    await meme.save();
    
    // Populer les informations utilisateur pour les commentaires
    await meme.populate('comments.user', 'username');
    
    res.json(meme.comments);
  } catch (err) {
    console.error('Erreur commentaire:', err);
    res.status(500).json({ error: err.message });
  }
};

// INCRÉMENTER LES VUES
exports.incrementViews = async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    if (meme) {
      meme.views = (meme.views || 0) + 1;
      await meme.save();
    }
    res.json({ views: meme?.views || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};