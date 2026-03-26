// frontend/src/components/UserMenu.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function UserMenu() {
  const { user, logout } = useAuth();

  return (
    <div className="user-menu-dropdown">
      <div className="user-info">
        <div className="user-avatar-small">
          {user?.avatar ? (
            <img src={`http://localhost:5000${user.avatar}`} alt={user.username} />
          ) : (
            <span>{user?.username?.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div>
          <div className="username">{user?.username}</div>
          <div className="user-email">{user?.email}</div>
        </div>
      </div>
      
      <div className="menu-items">
        <Link to="/profile">
          <span>👤</span> Mon profil
        </Link>
        <Link to="/my-memes">
          <span>🎨</span> Mes mèmes
        </Link>
        <Link to="/edit-profile">
          <span>⚙️</span> Modifier profil
        </Link>
        <button onClick={logout} className="logout-item">
          <span>🚪</span> Déconnexion
        </button>
      </div>
    </div>
  );
}

export default UserMenu;