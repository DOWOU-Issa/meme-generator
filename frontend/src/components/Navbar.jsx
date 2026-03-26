// frontend/src/components/Navbar.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setShowMenu(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          🎭 Meme Generator
        </Link>

        <div className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Éditeur
          </Link>
          <Link to="/gallery" className={location.pathname === '/gallery' ? 'active' : ''}>
            Galerie
          </Link>
          
          {isAuthenticated ? (
            <>
              <Link to="/my-memes" className={location.pathname === '/my-memes' ? 'active' : ''}>
                Mes mèmes
              </Link>
              
              <div className="user-menu" onClick={() => setShowMenu(!showMenu)}>
                <div className="user-avatar">
                  {user?.avatar ? (
                    <img src={`http://localhost:5000${user.avatar}`} alt={user.username} />
                  ) : (
                    <div className="avatar-placeholder">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                
                {showMenu && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <strong>{user?.username}</strong>
                      <small>{user?.email}</small>
                    </div>
                    <Link to="/profile" onClick={() => setShowMenu(false)}>
                      👤 Mon profil
                    </Link>
                    <Link to="/edit-profile" onClick={() => setShowMenu(false)}>
                      ⚙️ Modifier profil
                    </Link>
                    <hr />
                    <button onClick={handleLogout} className="logout-btn">
                      🚪 Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn">Connexion</Link>
              <Link to="/register" className="nav-btn register">Inscription</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;