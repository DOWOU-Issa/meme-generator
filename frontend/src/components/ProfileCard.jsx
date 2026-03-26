// frontend/src/components/ProfileCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';  // Ajouter cet import

function ProfileCard({ user, profile, stats }) {
  const avatarUrl = profile?.avatar 
    ? `http://localhost:5000${profile.avatar}` 
    : '/default-avatar.png';

  return (
    <div className="profile-card">
      <div className="profile-avatar">
        {avatarUrl && avatarUrl !== '/default-avatar.png' ? (
          <img src={avatarUrl} alt={user?.username} />
        ) : (
          <div className="avatar-initials">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      
      <div className="profile-info">
        <h2>{profile?.fullName || user?.username}</h2>
        <p className="username">@{user?.username}</p>
        
        {profile?.bio && (
          <p className="bio">{profile.bio}</p>
        )}
        
        {profile?.location && (
          <p className="location">📍 {profile.location}</p>
        )}
        
        {profile?.website && (
          <a href={profile.website} target="_blank" rel="noopener noreferrer" className="website">
            🌐 {profile.website}
          </a>
        )}
        
        {(profile?.socialLinks?.twitter || profile?.socialLinks?.instagram || profile?.socialLinks?.facebook) && (
          <div className="social-links">
            {profile.socialLinks.twitter && (
              <a href={`https://twitter.com/${profile.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer">
                🐦 {profile.socialLinks.twitter}
              </a>
            )}
            {profile.socialLinks.instagram && (
              <a href={`https://instagram.com/${profile.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer">
                📸 {profile.socialLinks.instagram}
              </a>
            )}
            {profile.socialLinks.facebook && (
              <a href={`https://facebook.com/${profile.socialLinks.facebook}`} target="_blank" rel="noopener noreferrer">
                📘 {profile.socialLinks.facebook}
              </a>
            )}
          </div>
        )}
        
        <div className="profile-stats">
          <div className="stat">
            <span className="stat-value">{stats?.memesCount || 0}</span>
            <span className="stat-label">Mèmes</span>
          </div>
        </div>
        
        <Link to="/edit-profile" className="edit-profile-btn">
          ✏️ Modifier mon profil
        </Link>
      </div>
    </div>
  );
}

export default ProfileCard;