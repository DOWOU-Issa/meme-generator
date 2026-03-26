// frontend/src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';
import MemeCard from '../components/MemeCard';
import { getMemes } from '../services/memeService';
import Toast from '../components/Toast';
import { ClipLoader } from 'react-spinners';

function Profile() {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchProfile();
    fetchUserMemes();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/profile/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setProfile(data);
    } catch (error) {
      console.error('Erreur chargement profil:', error);
    }
  };

  const fetchUserMemes = async () => {
    try {
      const data = await getMemes(1, 6, { userId: user?._id });
      setMemes(data.memes);
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    memesCount: memes.length
  };

  return (
    <div className="profile-page">
      {profile && (
        <ProfileCard user={user} profile={profile} stats={stats} />
      )}
      
      <div className="user-memes-section">
        <h2>Mes derniers mèmes</h2>
        {loading ? (
          <ClipLoader size={40} color="#4caf50" />
        ) : memes.length === 0 ? (
          <p className="no-memes">Aucun mème créé pour le moment</p>
        ) : (
          <div className="memes-mini-grid">
            {memes.map(meme => (
              <div key={meme._id} className="meme-mini-card">
                <img src={`http://localhost:5000${meme.imageUrl}`} alt="Mème" />
              </div>
            ))}
          </div>
        )}
      </div>
      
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

export default Profile;