// ✅ src/pages/Layout.js
import React from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";
import "./AdminPage.css";
import Footer from '../components/Footer';

function Layout() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");  // Redirige vers la page d'accueil après la déconnexion
  };

  return (
    <div className="landing-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          <NavLink to="/">
            <img src="/img/logo.png" alt="Logo" />
          </NavLink>
        </div>

        <ul className="nav-links">
          <li><NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>Accueil</NavLink></li>
          <li><NavLink to={user ? "/dashboard/about" : "/about"} className={({ isActive }) => isActive ? "active" : ""}>À propos</NavLink></li>
          <li><NavLink to={user ? "/dashboard/reserver" : "/reservation"} className={({ isActive }) => isActive ? "active" : ""}>Réserver</NavLink></li>
          {user && (
            <li><NavLink to="/mes-reservations" className={({ isActive }) => isActive ? "active" : ""}>Mes réservations</NavLink></li>
          )}
        </ul>

        {!user ? (
          <button className="btn-create" onClick={() => navigate("/login")}>Connexion</button>
        ) : (
          <button className="btn-create" onClick={handleLogout}>Se déconnecter</button>
        )}
      </nav>

      {/* Le contenu des pages va ici */}
      <Outlet />  {/* Ceci va rendre le contenu des routes définies */}

      {/* Footer ajouté à la fin */}
      <Footer />
    </div>
  );
}

export default Layout;
