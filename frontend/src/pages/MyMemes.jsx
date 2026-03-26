// frontend/src/pages/MyMemes.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import MemeCard from '../components/MemeCard';
import { getMyMemes, deleteMeme } from '../services/memeService';
import Toast from '../components/Toast';
import { ClipLoader } from 'react-spinners';

function MyMemes() {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const { user } = useAuth();

  useEffect(() => {
    loadMemes();
  }, [page]);

  const loadMemes = async () => {
    setLoading(true);
    try {
      const data = await getMyMemes(page);
      setMemes(data.memes);
      setTotalPages(data.totalPages);
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMeme(id);
      setMemes(memes.filter(m => m._id !== id));
      setToast({ show: true, message: 'Mème supprimé !', type: 'success' });
    } catch (error) {
      setToast({ show: true, message: error.message, type: 'error' });
    }
  };

  if (loading && page === 1) {
    return (
      <div className="loading-container">
        <ClipLoader size={50} color="#4caf50" />
      </div>
    );
  }

  return (
    <div className="my-memes-page">
      <h1>Mes mèmes</h1>
      
      {memes.length === 0 ? (
        <div className="empty-state">
          <p>Vous n'avez pas encore créé de mèmes.</p>
          <a href="/" className="create-btn">Créer mon premier mème</a>
        </div>
      ) : (
        <>
          <div className="memes-grid">
            {memes.map(meme => (
              <MemeCard
                key={meme._id}
                meme={meme}
                onDelete={handleDelete}
              />
            ))}
          </div>
          
          {totalPages > 1 && (
            <div className="pagination">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                ← Précédent
              </button>
              <span>Page {page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                Suivant →
              </button>
            </div>
          )}
        </>
      )}
      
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

export default MyMemes;