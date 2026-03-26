// frontend/src/components/MemeCard.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { likeMeme } from '../services/memeService';

function MemeCard({ meme, onDelete, onLike }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(meme?.likes?.includes(user?._id));
  const [likesCount, setLikesCount] = useState(meme?.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    if (!user) return;
    try {
      const result = await likeMeme(meme._id);
      setLiked(result.liked);
      setLikesCount(result.likes);
      if (onLike) onLike(meme._id, result);
    } catch (error) {
      console.error('Erreur like:', error);
    }
  };

  const imageUrl = meme.imageUrl.startsWith('http') 
    ? meme.imageUrl 
    : `http://localhost:5000${meme.imageUrl}`;

  return (
    <div className="meme-card">
      <div className="meme-header">
        <div className="user-info">
          <div className="user-avatar-mini">
            {meme.user?.avatar ? (
              <img src={`http://localhost:5000${meme.user.avatar}`} alt={meme.user.username} />
            ) : (
              <span>{meme.user?.username?.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <span className="username">{meme.user?.username}</span>
        </div>
        {user?._id === meme.user?._id && (
          <button onClick={() => onDelete(meme._id)} className="delete-meme-btn">
            🗑️
          </button>
        )}
      </div>
      
      <div className="meme-image-container">
        <img src={imageUrl} alt="Mème" className="meme-image" />
        {meme.topText && <div className="meme-text-top">{meme.topText}</div>}
        {meme.bottomText && <div className="meme-text-bottom">{meme.bottomText}</div>}
      </div>
      
      <div className="meme-actions">
        <button onClick={handleLike} className={`like-btn ${liked ? 'liked' : ''}`}>
          ❤️ {likesCount}
        </button>
        <button onClick={() => setShowComments(!showComments)} className="comment-btn">
          💬 {meme.comments?.length || 0}
        </button>
        <button onClick={() => window.open(imageUrl, '_blank')} className="download-btn">
          📥
        </button>
      </div>
      
      {showComments && (
        <div className="comments-section">
          <h4>Commentaires</h4>
          {meme.comments?.map((comment, idx) => (
            <div key={idx} className="comment">
              <strong>{comment.user?.username}:</strong> {comment.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MemeCard;