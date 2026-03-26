// frontend/src/utils/constants.js
export const API_URL = 'http://localhost:5000/api';
export const UPLOADS_URL = 'http://localhost:5000/uploads';

export const MEME_TEMPLATES = [
  { id: 1, name: 'Drake Hotline', url: '/templates/drake.jpg' },
  { id: 2, name: 'Distracted Boyfriend', url: '/templates/distracted.jpg' },
  { id: 3, name: 'Two Buttons', url: '/templates/buttons.jpg' },
  { id: 4, name: 'This Is Fine', url: '/templates/fine.jpg' },
  { id: 5, name: 'Change My Mind', url: '/templates/changemymind.jpg' }
];

export const DEFAULT_AVATAR = '/uploads/default-avatar.png';

export const PAGINATION_LIMITS = [12, 24, 48];

export const TOAST_DURATION = 3000;