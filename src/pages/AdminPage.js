// src/pages/AdminPage.js
import React from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import "./AdminPage.css";

function AdminPage() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="landing-container">
      {/*  NAVBAR identique à Layout.js */}
      <nav className="navbar">
        <div className="logo">
          <NavLink to="/admin">
            <img src="/img/logo.png" alt="Logo Admin" />
          </NavLink>
        </div>

        <ul className="nav-links">
          <li>
            <NavLink to="/admin" className={({ isActive }) => isActive ? "active" : ""}>
              Accueil
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin/gestion" className={({ isActive }) => isActive ? "active" : ""}>
              Gestion d'Admin
            </NavLink>
          </li>
        </ul>

        <button className="btn-create" onClick={handleLogout}>
          Se déconnecter
        </button>
      </nav>

      {/*  CONTENU PRINCIPAL */}
      <div className="main-content">
        <div className="text-section">
          <div className="explore-btn">🧑‍💼 Espace Admin</div>
          <h1>Bienvenue dans l'espace Administrateur</h1>
          <p className="subtext">
            Gérez les comptes des voyageurs, les trajets et les réservations.
          </p>
          <div className="store-buttons">
            <img src="https://cdn-icons-png.flaticon.com/512/888/888857.png" alt="Google Play" />
            <img src="https://cdn-icons-png.flaticon.com/512/888/888841.png" alt="App Store" />
          </div>
        </div>
        <div className="image-section">
          <img src="/img/sp1.jpg" alt="Admin" />
        </div>
      </div>
    </div>
  );
}

export default AdminPage;
