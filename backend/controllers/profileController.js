// backend/controllers/profileController.js
const Profile = require('../models/Profile');
const fs = require('fs');
const path = require('path');

// Obtenir le profil de l'utilisateur connecté
exports.getMyProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });
    
    if (!profile) {
      profile = await Profile.create({
        user: req.user._id,
        fullName: req.user.username,
        avatar: '/uploads/default-avatar.png'
      });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour le profil
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, bio, location, website, socialLinks, preferences } = req.body;
    
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profil non trouvé' });
    }
    
    if (fullName !== undefined) profile.fullName = fullName;
    if (bio !== undefined) profile.bio = bio;
    if (location !== undefined) profile.location = location;
    if (website !== undefined) profile.website = website;
    if (socialLinks !== undefined) profile.socialLinks = { ...profile.socialLinks, ...socialLinks };
    if (preferences !== undefined) profile.preferences = { ...profile.preferences, ...preferences };
    
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour l'avatar
exports.updateAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier uploadé' });
    }
    
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profil non trouvé' });
    }
    
    // Supprimer l'ancien avatar s'il n'est pas celui par défaut
    if (profile.avatar && profile.avatar !== '/uploads/default-avatar.png') {
      const oldAvatarPath = path.join(__dirname, '..', profile.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }
    
    const avatarUrl = `/uploads/${req.file.filename}`;
    profile.avatar = avatarUrl;
    await profile.save();
    
    res.json({ 
      avatar: avatarUrl, 
      profile,
      message: 'Photo de profil mise à jour avec succès'
    });
  } catch (error) {
    console.error('Erreur upload avatar:', error);
    res.status(500).json({ message: error.message });
  }
};

// Supprimer l'avatar (remettre celui par défaut)
exports.deleteAvatar = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profil non trouvé' });
    }
    
    // Supprimer l'ancien avatar s'il n'est pas celui par défaut
    if (profile.avatar && profile.avatar !== '/uploads/default-avatar.png') {
      const oldAvatarPath = path.join(__dirname, '..', profile.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }
    
    profile.avatar = '/uploads/default-avatar.png';
    await profile.save();
    
    res.json({ 
      avatar: profile.avatar,
      message: 'Photo de profil supprimée'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};