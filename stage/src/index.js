import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App'; // le composant principal
import reportWebVitals from './reportWebVitals'; // optionnel

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Si tu veux mesurer les performances de ton app
reportWebVitals();
