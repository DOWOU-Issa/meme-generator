// frontend/src/pages/EditProfile.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import { ClipLoader } from 'react-spinners';

function EditProfile() {
  const { user, token, setUser } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    bio: '',
    location: '',
    website: '',
    twitter: '',
    instagram: '',
    facebook: ''
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [currentAvatar, setCurrentAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const fileInputRef = useRef();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/profile/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setFormData({
        fullName: data.fullName || '',
        bio: data.bio || '',
        location: data.location || '',
        website: data.website || '',
        twitter: data.socialLinks?.twitter || '',
        instagram: data.socialLinks?.instagram || '',
        facebook: data.socialLinks?.facebook || ''
      });
      if (data.avatar) {
        setCurrentAvatar(`http://localhost:5000${data.avatar}`);
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setToast({ show: true, message: 'Veuillez sélectionner une image', type: 'error' });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setToast({ show: true, message: 'L\'image ne doit pas dépasser 5 Mo', type: 'error' });
        return;
      }
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleUploadAvatar = async () => {
    if (!avatar) return;
    
    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', avatar);
    
    try {
      const res = await fetch('http://localhost:5000/api/profile/me/avatar', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      const data = await res.json();
      if (res.ok) {
        setCurrentAvatar(`http://localhost:5000${data.avatar}`);
        setAvatar(null);
        setAvatarPreview(null);
        setToast({ show: true, message: 'Photo de profil mise à jour !', type: 'success' });
        // Mettre à jour l'utilisateur dans le contexte
        if (setUser) {
          setUser({ ...user, avatar: data.avatar });
        }
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async () => {
    setShowDeleteConfirm(false);
    setUploadingAvatar(true);
    try {
      const res = await fetch('http://localhost:5000/api/profile/me/avatar', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await res.json();
      if (res.ok) {
        setCurrentAvatar('http://localhost:5000/uploads/default-avatar.png');
        setAvatar(null);
        setAvatarPreview(null);
        setToast({ show: true, message: 'Photo de profil supprimée', type: 'success' });
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const profileRes = await fetch('http://localhost:5000/api/profile/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          bio: formData.bio,
          location: formData.location,
          website: formData.website,
          socialLinks: {
            twitter: formData.twitter,
            instagram: formData.instagram,
            facebook: formData.facebook
          }
        })
      });
      
      if (!profileRes.ok) throw new Error('Erreur mise à jour');
      
      setToast({ show: true, message: 'Profil mis à jour !', type: 'success' });
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-page">
      <h1>Modifier mon profil</h1>
      
      <div className="avatar-section">
        <h3>Photo de profil</h3>
        <div className="avatar-container">
          <div className="avatar-preview">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Aperçu" />
            ) : currentAvatar ? (
              <img src={currentAvatar} alt="Avatar" />
            ) : (
              <div className="avatar-placeholder-large">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <div className="avatar-actions">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleAvatarChange}
              style={{ display: 'none' }}
            />
            <button 
              onClick={() => fileInputRef.current.click()}
              className="avatar-btn"
              disabled={uploadingAvatar}
            >
              📷 Choisir une photo
            </button>
            {avatar && (
              <button 
                onClick={handleUploadAvatar}
                className="avatar-btn upload"
                disabled={uploadingAvatar}
              >
                {uploadingAvatar ? <ClipLoader size={20} /> : '✅ Enregistrer'}
              </button>
            )}
            {currentAvatar && currentAvatar !== 'http://localhost:5000/uploads/default-avatar.png' && (
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="avatar-btn delete"
                disabled={uploadingAvatar}
              >
                🗑️ Supprimer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Supprimer la photo ?</h3>
            <p>Voulez-vous vraiment supprimer votre photo de profil ?</p>
            <div className="confirm-actions">
              <button onClick={() => setShowDeleteConfirm(false)} className="cancel-btn">
                Annuler
              </button>
              <button onClick={handleDeleteAvatar} className="confirm-btn">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="edit-profile-form">
        <div className="form-group">
          <label>Nom complet</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Votre nom complet"
          />
        </div>
        
        <div className="form-group">
          <label>Bio</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows="4"
            placeholder="Parlez de vous..."
            maxLength="500"
          />
          <small>{formData.bio.length}/500</small>
        </div>
        
        <div className="form-group">
          <label>Localisation</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Ville, pays"
          />
        </div>
        
        <div className="form-group">
          <label>Site web</label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>
        
        <h3>Réseaux sociaux</h3>
        
        <div className="form-group">
          <label>🐦 Twitter</label>
          <input
            type="text"
            name="twitter"
            value={formData.twitter}
            onChange={handleChange}
            placeholder="@username"
          />
        </div>
        
        <div className="form-group">
          <label>📸 Instagram</label>
          <input
            type="text"
            name="instagram"
            value={formData.instagram}
            onChange={handleChange}
            placeholder="@username"
          />
        </div>
        
        <div className="form-group">
          <label>📘 Facebook</label>
          <input
            type="text"
            name="facebook"
            value={formData.facebook}
            onChange={handleChange}
            placeholder="username"
          />
        </div>
        
        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? <ClipLoader size={20} color="#fff" /> : '💾 Enregistrer les modifications'}
        </button>
      </form>
      
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, show: false })}
        />
      )}
    </div>
  );
}

export default EditProfile;