import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./pages/Layout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import LoginAdmin from "./pages/Admi/mk/LoginAdmin";
import ReservePage from "./pages/ReservePage";
import Apropos from "./pages/Apropos";
import AdminPage from "./pages/AdminPage";
import GestionPage from "./pages/GestionPage";
import AjouterVehicule from "./pages/AjouterVehicule";
import MesReservations from "./pages/MesReservations";

import { auth, db } from "./firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

function Accueil() {
  const user = auth.currentUser;
  return user ? (
    <div className="main-content">
      <div className="text-section">
        <div className="explore-btn">🎫 Espace Client</div>
        <h1>Bienvenue dans votre espace de réservation</h1>
        <p className="subtext">Consultez les trajets disponibles et gérez vos réservations facilement.</p>
      </div>
      <div className="image-section">
        <img src="/img/sp1.jpg" alt="Car" className="car-image" />
      </div>
    </div>
  ) : (
    <div className="main-content">
      <div className="text-section">
        <div className="explore-btn">🚌 Réservez votre place en ligne</div>
        <h1>Voyage Morondava → Antananarivo</h1>
        <p className="subtext">Simplifiez vos déplacements en réservant votre place dès maintenant. Trajets quotidiens disponibles.</p>
      </div>
      <div className="image-section">
        <img src="/img/sp1.jpg" alt="Bus" className="car-image" />
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const ref = doc(db, "users", u.uid);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            setRole(snap.data().role);
          } else {
            await setDoc(ref, { email: u.email, role: "user" });
            setRole("user");
          }
        } catch (e) {
          console.error(e);
          setRole(null);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return <div style={{ padding: "3rem", textAlign: "center" }}>Chargement...</div>;

  return (
    <Router>
      <Routes>
        {/* ✅ Layout pour les pages client/public */}
        <Route element={<Layout />}>
          <Route path="/" element={<Accueil />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reservation" element={<ReservePage />} />
          <Route path="/about" element={<Apropos />} />
          <Route path="/dashboard/about" element={user ? <Apropos /> : <Navigate to="/login" />} />
          <Route path="/dashboard/reserver" element={user ? <ReservePage /> : <Navigate to="/login" />} />
          <Route path="/mes-reservations" element={user ? <MesReservations /> : <Navigate to="/login" />} />
        </Route>

        {/* ✅ Pages admin sans Layout */}
        <Route path="/admin/login" element={<LoginAdmin />} />
        <Route path="/admin" element={user && role === "admin" ? <AdminPage /> : <Navigate to="/admin/login" />} />
        <Route path="/admin/gestion" element={user && role === "admin" ? <GestionPage /> : <Navigate to="/admin/login" />} />
        <Route path="/admin/reserver" element={user && role === "admin" ? <ReservePage /> : <Navigate to="/admin/login" />} />
        <Route path="/admin/ajouter-vehicule" element={user && role === "admin" ? <AjouterVehicule /> : <Navigate to="/admin/login" />} />

        {/* ✅ Route par défaut */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
