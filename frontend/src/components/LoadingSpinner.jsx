// frontend/src/components/LoadingSpinner.jsx
import React from 'react';
import { ClipLoader } from 'react-spinners';

function LoadingSpinner({ size = 50, color = "#4caf50", text = "Chargement..." }) {
  return (
    <div className="loading-spinner-container">
      <ClipLoader size={size} color={color} />
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;