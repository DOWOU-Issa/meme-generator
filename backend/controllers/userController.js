// backend/controllers/userController.js
const User = require('../models/User');
const Profile = require('../models/Profile');
const Meme = require('../models/Meme');

// Obtenir tous les utilisateurs (admin)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un utilisateur par ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    const profile = await Profile.findOne({ user: user._id });
    const memesCount = await Meme.countDocuments({ user: user._id });
    
    res.json({
      ...user.toObject(),
      profile,
      stats: { memesCount }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mettre à jour un utilisateur
exports.updateUser = async (req, res) => {
  try {
    const { username, email } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Vérifier si le nouveau username/email existe déjà
    if (username && username !== user.username) {
      const usernameExists = await User.findOne({ username });
      if (usernameExists) {
        return res.status(400).json({ message: 'Nom d\'utilisateur déjà pris' });
      }
      user.username = username;
    }
    
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email déjà utilisé' });
      }
      user.email = email;
    }
    
    await user.save();
    res.json({ message: 'Utilisateur mis à jour', user: user.select('-password') });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Supprimer un utilisateur
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Supprimer tous les memes de l'utilisateur
    await Meme.deleteMany({ user: user._id });
    // Supprimer le profil
    await Profile.findOneAndDelete({ user: user._id });
    // Supprimer l'utilisateur
    await user.deleteOne();
    
    res.json({ message: 'Utilisateur et toutes ses données supprimés' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};