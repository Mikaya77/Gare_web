import React, { useState, useEffect } from 'react';
import './Footer.css';

const Footer = () => {
  // État pour gérer le mode nuit/jour
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Fonction pour basculer entre le mode nuit et le mode jour
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);  // Bascule l'état du mode
  };

  // Appliquer le mode nuit/jour sur le body
  useEffect(() => {
    // Lorsque isDarkMode change, on applique ou retire la classe 'dark-mode' sur le body
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  return (
    <footer className={`footer ${isDarkMode ? 'dark' : ''}`}>
      <div className="footer-container">
        {/* Colonne 1 : Informations de contact */}
        <div className="footer-col">
          <h3>Contact</h3>
          <p>Mikaya Valimbavaka, Morondava</p>
          <p>Email: <a href="mailto:mikayavalimbavaka@gmail.com">mikayavalimbavaka@gmail.com</a></p>
          <p>Téléphone: +261331576598</p>
        </div>

        {/* Colonne 2 : Liens vers les services */}
        <div className="footer-col">
          <h3>Services</h3>
          <ul>
            <li><a href="#">Composants</a></li>
            <li><a href="#">Modèles de sites Web</a></li>
            <li><a href="#">Icônes</a></li>
          </ul>
        </div>

        {/* Colonne 3 : Liens vers la société */}
        <div className="footer-col">
          <h3>Société</h3>
          <ul>
            <li><a href="#">Service</a></li>
            <li><a href="#">Fonctionnalités</a></li>
            <li><a href="#">Notre équipe</a></li>
            <li><a href="#">Contactez-nous</a></li>
          </ul>
        </div>

        {/* Colonne 4 : Médias sociaux */}
        <div className="footer-col">
          <h3>Nos Médias Sociaux</h3>
          <ul>
            <li><a href="https://www.instagram.com/mikavalimbavaka?igsh=aWVsZ2UxYzd3bTJi">Instagram</a></li>
            <li><a href="https://www.facebook.com/mikaya.valimbavaka">Facebook</a></li>
            <li><a href="https://x.com/MikVal66268?t=nRonTij9PEcreMbbZHBP_Q&s=09">Twitter</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>Copyright ©2025 Tous droits réservés - <a href="https://www.facebook.com/mikaya.valimbavaka">Mikaya Valimbavaka</a></p>
      </div>

      {/* Bouton pour basculer entre le mode nuit et jour */}
      <div className="theme-toggle">
        <button onClick={toggleTheme} className={isDarkMode ? 'active' : ''}>
          <span className="sun-icon">☀️</span>  {/* Icône soleil */}
          <span className="moon-icon">🌙</span>  {/* Icône lune */}
        </button>
      </div>
    </footer>
  );
};

export default Footer;
