// backend/controllers/authController.js
const User = require('../models/User');
const Profile = require('../models/Profile');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// INSCRIPTION
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ 
        message: userExists.email === email ? 'Email déjà utilisé' : 'Nom d\'utilisateur déjà pris' 
      });
    }
    
    // Créer l'utilisateur
    const user = await User.create({
      username,
      email,
      password
    });
    
    // Créer le profil associé
    await Profile.create({
      user: user._id,
      fullName: username,
      avatar: '/uploads/default-avatar.png'
    });
    
    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ message: error.message });
  }
};

// CONNEXION
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }
    
    user.lastLogin = Date.now();
    await user.save();
    
    const profile = await Profile.findOne({ user: user._id });
    
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: profile?.avatar,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ message: error.message });
  }
};

// OBTENIR PROFIL UTILISATEUR
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const profile = await Profile.findOne({ user: user._id });
    
    res.json({
      ...user.toObject(),
      profile
    });
  } catch (error) {
    console.error('Erreur getMe:', error);
    res.status(500).json({ message: error.message });
  }
};