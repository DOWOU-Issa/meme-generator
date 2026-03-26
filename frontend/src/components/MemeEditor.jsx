// frontend/src/components/MemeEditor.jsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import Toast from './Toast';
import { useAuth } from '../context/AuthContext';
import { createMeme } from '../services/memeService';

function MemeEditor() {
  const { user, isAuthenticated } = useAuth();
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [publishedUrl, setPublishedUrl] = useState(null);
  const [isPublic, setIsPublic] = useState(true);
  const [tags, setTags] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const canvasRef = useRef();
  const imageRef = useRef();
  const { width, height } = useWindowSize();

  // Fonction pour dessiner le mème
  const drawMeme = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) {
      return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Définir les dimensions du canvas
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    
    // Dessiner l'image
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    // Configurer le style du texte
    ctx.font = `bold ${Math.max(24, Math.floor(canvas.width / 20))}px Impact`;
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = Math.max(2, Math.floor(canvas.width / 200));
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    
    // Dessiner le texte du haut
    if (topText.trim()) {
      const x = canvas.width / 2;
      const y = 50 + (canvas.height * 0.05);
      ctx.fillText(topText, x, y);
      ctx.strokeText(topText, x, y);
    }
    
    // Dessiner le texte du bas
    if (bottomText.trim()) {
      const x = canvas.width / 2;
      const y = canvas.height - 30 - (canvas.height * 0.05);
      ctx.fillText(bottomText, x, y);
      ctx.strokeText(bottomText, x, y);
    }
    
    ctx.shadowBlur = 0;
  }, [topText, bottomText]);

  // Gérer le chargement de l'image
  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImagePreview(url);
      setImageLoaded(false);
      
      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
        setImageLoaded(true);
      };
      img.src = url;
      
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setImagePreview(null);
      setImageLoaded(false);
      imageRef.current = null;
    }
  }, [imageFile]);

  // Dessiner quand l'image est chargée ou que le texte change
  useEffect(() => {
    if (imageLoaded && imageRef.current) {
      drawMeme();
    }
  }, [imageLoaded, topText, bottomText, drawMeme]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setPublishedUrl(null);
      setTopText('');
      setBottomText('');
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setTopText('');
    setBottomText('');
    setPublishedUrl(null);
    setImageLoaded(false);
    imageRef.current = null;
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    try {
      const link = document.createElement('a');
      link.download = 'meme.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      setToastMessage('Mème téléchargé avec succès !');
      setToastType('success');
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      setToastMessage('Erreur lors du téléchargement');
      setToastType('error');
    }
  };

  const handlePublish = async () => {
    if (!isAuthenticated) {
      setToastMessage('Vous devez être connecté pour publier un mème');
      setToastType('error');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      setToastMessage('Génération du mème en cours...');
      return;
    }

    setPublishing(true);

    canvas.toBlob(async (blob) => {
      if (blob) {
        const formData = new FormData();
        formData.append('image', blob, 'meme.png');
        formData.append('topText', topText);
        formData.append('bottomText', bottomText);
        formData.append('isPublic', isPublic);
        if (tags) formData.append('tags', tags);

        try {
          const data = await createMeme(formData);
          const fullUrl = `http://localhost:5000${data.imageUrl}`;
          setPublishedUrl(fullUrl);
          setToastMessage('Mème publié dans la galerie !');
          setToastType('success');
        } catch (error) {
          console.error('Erreur publication:', error);
          setToastMessage(error.message || 'Échec de la publication');
          setToastType('error');
        } finally {
          setPublishing(false);
        }
      } else {
        setToastMessage('Erreur lors de la génération du mème');
        setToastType('error');
        setPublishing(false);
      }
    }, 'image/png');
  };

  return (
    <div className={`meme-editor ${publishedUrl ? 'published' : ''}`}>
      <h2>Éditeur de Mèmes</h2>
      
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleImageChange}
        disabled={publishing}
      />

      {toastMessage && (
        <Toast 
          message={toastMessage} 
          type={toastType}
          onClose={() => setToastMessage('')} 
        />
      )}

      {imageFile && (
        <>
          <input
            type="text"
            placeholder="Texte du haut"
            value={topText}
            onChange={(e) => setTopText(e.target.value)}
            disabled={publishing}
          />
          <input
            type="text"
            placeholder="Texte du bas"
            value={bottomText}
            onChange={(e) => setBottomText(e.target.value)}
            disabled={publishing}
          />
          
          <input
            type="text"
            placeholder="Tags (séparés par des virgules)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            disabled={publishing}
          />
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              disabled={publishing}
            />
            Rendre public dans la galerie
          </label>
          
          <div style={{ margin: '20px 0', textAlign: 'center' }}>
            <canvas 
              ref={canvasRef} 
              style={{ 
                maxWidth: '100%', 
                height: 'auto',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }} 
            />
          </div>
          
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={handleDownload} disabled={publishing}>
              📥 Télécharger le mème
            </button>
            <button onClick={handleRemoveImage} disabled={publishing}>
              🗑️ Supprimer l'image
            </button>
            <button onClick={handlePublish} disabled={publishing}>
              {publishing ? '⏳ Publication...' : '📤 Publier dans la galerie'}
            </button>
          </div>
        </>
      )}

      {publishedUrl && (
        <Confetti
          width={width}
          height={height}
          numberOfPieces={200}
          recycle={false}
          gravity={0.3}
        />
      )}

      {publishedUrl && (
        <div className="share-group">
          <h3>🎉 Partager ce mème :</h3>
          <div className="share-buttons-row">
            <button
              className="share-button"
              onClick={() => {
                navigator.clipboard.writeText(publishedUrl)
                  .then(() => setToastMessage("Lien copié dans le presse-papier"))
                  .catch(() => setToastMessage("Échec de la copie"));
              }}
            >
              📋 Copier le lien
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(publishedUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="share-button"
            >
              💬 WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publishedUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="share-button"
            >
              📘 Facebook
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(publishedUrl)}&text=Regarde ce mème !`}
              target="_blank"
              rel="noopener noreferrer"
              className="share-button"
            >
              🐦 Twitter
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemeEditor;