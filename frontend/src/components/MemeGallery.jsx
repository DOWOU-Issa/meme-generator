// frontend/src/components/MemeGallery.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { likeMeme, addComment } from '../services/memeService';
import Toast from './Toast';

function MemeGallery({ memes = [], onDelete, onLikeUpdate }) {
  const { user, isAuthenticated } = useAuth();
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [modalIndex, setModalIndex] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [commentText, setCommentText] = useState('');
  const [localMemes, setLocalMemes] = useState([]);
  const [likingStates, setLikingStates] = useState({});

  // Normaliser les données des mèmes
  useEffect(() => {
    const normalizedMemes = memes.map(meme => ({
      ...meme,
      likes: Array.isArray(meme.likes) ? meme.likes : [],
      likesCount: Array.isArray(meme.likes) ? meme.likes.length : 0,
      comments: Array.isArray(meme.comments) ? meme.comments : []
    }));
    setLocalMemes(normalizedMemes);
  }, [memes]);

  const getImageUrl = (relativePath) => {
    if (!relativePath) return '/default-meme.png';
    return relativePath.startsWith('http') ? relativePath : `http://localhost:5000${relativePath}`;
  };

  const showModal = (index) => setModalIndex(index);
  const closeModal = () => setModalIndex(null);

  const showPrevious = () => {
    setModalIndex((prev) => (prev > 0 ? prev - 1 : localMemes.length - 1));
  };

  const showNext = () => {
    setModalIndex((prev) => (prev < localMemes.length - 1 ? prev + 1 : 0));
  };

  const handleDelete = async (e, id) => {
    if (e) e.stopPropagation();
    try {
      await onDelete(id);
      setLocalMemes(prev => prev.filter(m => m._id !== id));
      setToastMessage('Mème supprimé avec succès');
      setToastType('success');
      if (modalIndex !== null && localMemes[modalIndex]?._id === id) {
        closeModal();
      }
    } catch (err) {
      setToastMessage('Échec de la suppression');
      setToastType('error');
    }
  };

  // Vérifier si l'utilisateur actuel a liké le mème
  const hasUserLiked = (meme) => {
    if (!user || !meme.likes || !Array.isArray(meme.likes)) return false;
    return meme.likes.includes(user._id);
  };

  const handleLike = async (memeId) => {
    if (!isAuthenticated) {
      setToastMessage('Connectez-vous pour aimer un mème');
      setToastType('error');
      return;
    }
    
    // Empêcher les clics multiples
    if (likingStates[memeId]) return;
    setLikingStates(prev => ({ ...prev, [memeId]: true }));
    
    try {
      const result = await likeMeme(memeId);
      
      // Mettre à jour localement avec les données retournées
      setLocalMemes(prev => prev.map(m => {
        if (m._id === memeId) {
          const newLikes = result.likesArray || [];
          return { 
            ...m, 
            likes: newLikes,
            likesCount: newLikes.length
          };
        }
        return m;
      }));
      
      // Afficher le message
      if (result.liked) {
        setToastMessage('❤️ Vous aimez ce mème !');
        setToastType('success');
      } else {
        setToastMessage('💔 Like retiré');
        setToastType('success');
      }
      
      if (onLikeUpdate) onLikeUpdate(memeId, result);
    } catch (err) {
      console.error('Erreur like:', err);
      setToastMessage('Erreur lors du like');
      setToastType('error');
    } finally {
      setLikingStates(prev => ({ ...prev, [memeId]: false }));
    }
  };

  const handleAddComment = async (memeId) => {
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      setToastMessage('Connectez-vous pour commenter');
      setToastType('error');
      return;
    }
    
    try {
      const comments = await addComment(memeId, commentText);
      setLocalMemes(prev => prev.map(m => 
        m._id === memeId ? { ...m, comments: Array.isArray(comments) ? comments : [] } : m
      ));
      setCommentText('');
      setToastMessage('Commentaire ajouté !');
      setToastType('success');
    } catch (err) {
      setToastMessage('Erreur lors de l\'ajout du commentaire');
      setToastType('error');
    }
  };

  const currentMeme = modalIndex !== null ? localMemes[modalIndex] : null;

  return (
    <div className="gallery-layout">
      <div className="gallery-column">
        <h2>🎨 Galerie de Mèmes</h2>
        <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="toggle-view">
          {viewMode === 'grid' ? '📋 Vue Liste' : '🎨 Vue Mosaïque'}
        </button>

        {localMemes.length === 0 ? (
          <div className="empty-gallery">
            <p>Aucun mème pour le moment</p>
            <a href="/" className="create-first-meme">Créer mon premier mème 🚀</a>
          </div>
        ) : (
          <div className={`gallery-grid ${viewMode}`}>
            {localMemes.map((meme, idx) => {
              const liked = hasUserLiked(meme);
              const likeCount = meme.likes?.length || 0;
              
              return (
                <div key={meme._id} className={`gallery-item-wrapper ${viewMode === 'list' ? 'list-mode' : ''}`}>
                  <div onClick={() => showModal(idx)} className="gallery-item-clickable">
                    <img 
                      src={getImageUrl(meme.imageUrl)} 
                      alt="Mème" 
                      className="gallery-item"
                      onError={(e) => {
                        e.target.src = '/default-meme.png';
                      }}
                    />
                    {meme.topText && <div className="gallery-text-preview top">{meme.topText}</div>}
                    {meme.bottomText && <div className="gallery-text-preview bottom">{meme.bottomText}</div>}
                  </div>
                  
                  <div className="gallery-item-info">
                    <div className="gallery-user">
                      <span className="username">@{meme.user?.username || 'Anonyme'}</span>
                    </div>
                    <div className="gallery-stats">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLike(meme._id);
                        }} 
                        className={`like-btn-small ${liked ? 'liked' : ''}`}
                        disabled={likingStates[meme._id]}
                      >
                        <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
                        <span className="like-count">{likeCount}</span>
                      </button>
                      <span 
                        onClick={() => showModal(idx)} 
                        className="comment-count"
                      >
                        💬 {meme.comments?.length || 0}
                      </span>
                    </div>
                    {user?._id === meme.user?._id && (
                      <button onClick={(e) => handleDelete(e, meme._id)} className="delete-btn-small" title="Supprimer">
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {toastMessage && (
        <Toast 
          message={toastMessage} 
          type={toastType}
          onClose={() => setToastMessage('')} 
        />
      )}

      {currentMeme && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-image-container">
              <img 
                src={getImageUrl(currentMeme.imageUrl)} 
                alt="Mème" 
                className="modal-image"
                onError={(e) => {
                  e.target.src = '/default-meme.png';
                }}
              />
              {currentMeme.topText && <div className="modal-text top">{currentMeme.topText}</div>}
              {currentMeme.bottomText && <div className="modal-text bottom">{currentMeme.bottomText}</div>}
            </div>

            <div className="modal-nav">
              <button onClick={showPrevious} title="Précédent">←</button>
              <button onClick={showNext} title="Suivant">→</button>
            </div>

            <div className="modal-actions">
              <button 
                onClick={() => handleLike(currentMeme._id)} 
                className={`like-button ${hasUserLiked(currentMeme) ? 'liked' : ''}`}
                disabled={likingStates[currentMeme._id]}
              >
                <span className="like-icon">{hasUserLiked(currentMeme) ? '❤️' : '🤍'}</span>
                <span className="like-count">{currentMeme.likes?.length || 0}</span>
              </button>
              <button 
                onClick={() => {
                  const link = document.createElement('a');
                  link.download = 'meme.png';
                  link.href = getImageUrl(currentMeme.imageUrl);
                  link.click();
                  setToastMessage('Mème téléchargé !');
                  setToastType('success');
                }} 
                className="download-button"
              >
                📥 Télécharger
              </button>
              {user?._id === currentMeme.user?._id && (
                <button onClick={(e) => handleDelete(e, currentMeme._id)} className="delete-button">
                  🗑️ Supprimer
                </button>
              )}
            </div>

            <div className="comments-section">
              <h4>💬 Commentaires ({currentMeme.comments?.length || 0})</h4>
              <div className="comments-list">
                {currentMeme.comments && currentMeme.comments.length > 0 ? (
                  currentMeme.comments.map((comment, idx) => (
                    <div key={idx} className="comment">
                      <strong>@{comment.user?.username || 'Anonyme'}:</strong> {comment.text}
                    </div>
                  ))
                ) : (
                  <p className="no-comments">Aucun commentaire pour le moment</p>
                )}
              </div>
              {isAuthenticated && (
                <div className="add-comment">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Écrire un commentaire..."
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment(currentMeme._id)}
                  />
                  <button onClick={() => handleAddComment(currentMeme._id)}>Envoyer</button>
                </div>
              )}
            </div>

            <div className="modal-share-group">
              <h4>📤 Partager ce mème :</h4>
              <div className="share-buttons-row">
                <button 
                  className="share-button" 
                  onClick={() => {
                    navigator.clipboard.writeText(getImageUrl(currentMeme.imageUrl));
                    setToastMessage('Lien copié ! 📋');
                    setToastType('success');
                  }}
                >
                  📋 Copier le lien
                </button>
                <a 
                  href={`https://wa.me/?text=${encodeURIComponent(getImageUrl(currentMeme.imageUrl))}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="share-button"
                >
                  💬 WhatsApp
                </a>
                <a 
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getImageUrl(currentMeme.imageUrl))}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="share-button"
                >
                  📘 Facebook
                </a>
                <a 
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(getImageUrl(currentMeme.imageUrl))}&text=Regarde ce mème !`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="share-button"
                >
                  🐦 Twitter
                </a>
              </div>
            </div>

            <button onClick={closeModal} className="close-modal">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemeGallery;