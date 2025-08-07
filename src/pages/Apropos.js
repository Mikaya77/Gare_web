import React from "react";
import "./Apropos.css";

function Apropos() {
  return (
    <div className="apropos-page">
      <div className="apropos-container">
        <h2>À propos de Gare_web</h2>
        <p>
          Gare_web est une plateforme de réservation en ligne dédiée au transport régulier entre 
          Morondava et Antananarivo. Nous facilitons l’accès à des trajets sûrs, confortables et fiables.
        </p>

        <h3>Notre mission</h3>
        <p>
          Offrir un service de réservation simple et moderne à tous les voyageurs, même dans les zones éloignées.
        </p>

        <h3>Pourquoi nous choisir ?</h3>
        <ul>
          <li>Réservation 100% en ligne</li>
          <li>Départs quotidiens</li>
          <li>Conducteurs professionnels</li>
          <li>Support client rapide</li>
        </ul>

        <h2>À propos du développeur</h2>
        <div className="profile">
          <img src="/img/mk.jpg" alt="Valimbavaka Mard Sarobidy Mikaya" />
          <div className="info">
            <h3>Valimbavaka Mard Sarobidy Mikaya</h3>
            <p><strong>Profession :</strong> Informaticien — Génie Logiciel</p>
            <p><strong>Établissement :</strong> ISCaMen, Morondava</p>
            <p><strong>WhatsApp :</strong> 033 15 765 98</p>
            <p><strong>Email :</strong> mikayavalimbavaka@gmail.com</p>
          </div>
        </div>

        <p className="footer">
          Merci de soutenir ce projet pour une gestion moderne et efficace du transport routier à Morondava.
        </p>
      </div>
    </div>
  );
}

export default Apropos;
