// frontend/src/pages/Gallery.jsx - CORRIGÉ
import React, { useEffect, useState, useCallback } from 'react';
import MemeGallery from '../components/MemeGallery';
import Toast from '../components/Toast';
import { ClipLoader } from 'react-spinners';
import { getMemes, deleteMeme } from '../services/memeService';

function Gallery() {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [toastMessage, setToastMessage] = useState('');

  const fetchMemes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMemes(page);
      setMemes(data.memes);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
      setToastMessage('Erreur de chargement des mèmes');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchMemes();
  }, [fetchMemes]);

  const handleDelete = async (id) => {
    try {
      await deleteMeme(id);
      setMemes(prev => prev.filter(meme => meme._id !== id));
      setToastMessage('Mème supprimé avec succès');
    } catch (err) {
      setToastMessage('Échec de la suppression');
    }
  };

  if (error) {
    return <div className="error-message">Erreur : {error}</div>;
  }

  return (
    <div className="gallery-page">
      <h1>Galerie de Mèmes</h1>
      
      {loading && page === 1 ? (
        <div className="loader-container">
          <ClipLoader size={50} color="#4caf50" />
        </div>
      ) : (
        <>
          <MemeGallery 
            memes={memes} 
            onDelete={handleDelete}
          />
          
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Précédent
              </button>
              <span>Page {page} sur {totalPages}</span>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Suivant →
              </button>
            </div>
          )}
        </>
      )}

      {toastMessage && (
        <Toast 
          message={toastMessage} 
          onClose={() => setToastMessage('')} 
        />
      )}
    </div>
  );
}

export default Gallery;