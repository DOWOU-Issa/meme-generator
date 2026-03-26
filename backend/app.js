// backend/app.js
const cors = require('cors');
const express = require('express');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config');
const authRoutes = require('./routes/auth');
const memeRoutes = require('./routes/memes'); // Assurez-vous que le fichier s'appelle memes.js
const userRoutes = require('./routes/users');
const profileRoutes = require('./routes/profile');

const app = express();

connectDB();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', memeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profile', profileRoutes);

// Route 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Erreur serveur' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});