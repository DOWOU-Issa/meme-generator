// frontend/src/utils/validators.js
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validateUsername = (username) => {
  if (!username || username.length < 3) return 'Le nom d\'utilisateur doit contenir au moins 3 caractères';
  if (username.length > 30) return 'Le nom d\'utilisateur ne peut pas dépasser 30 caractères';
  if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres et underscores';
  return null;
};

export const validatePassword = (password) => {
  if (!password || password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
  return null;
};

export const validateMemeText = (text) => {
  if (text && text.length > 200) return 'Le texte ne peut pas dépasser 200 caractères';
  return null;
};

export const validateImageFile = (file) => {
  if (!file) return 'Aucun fichier sélectionné';
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) return 'Format non supporté. Utilisez JPG, PNG, GIF ou WEBP';
  if (file.size > 5 * 1024 * 1024) return 'L\'image ne doit pas dépasser 5 Mo';
  return null;
};