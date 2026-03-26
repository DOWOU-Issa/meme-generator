// frontend/src/pages/Home.jsx
import React from 'react';
import MemeEditor from '../components/MemeEditor';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      {user && (
        <div className="welcome-banner">
          <h2>Bienvenue, {user.username} !</h2>
          <p>Créez et partagez vos meilleurs mèmes</p>
        </div>
      )}
      <MemeEditor />
    </div>
  );
}

export default Home;