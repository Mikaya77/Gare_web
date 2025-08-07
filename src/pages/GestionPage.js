// src/pages/GestionPage.js
import React, { useEffect, useState } from "react";
import { db, auth } from "../firebaseConfig";
import { useNavigate, NavLink } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./AdminPage.css";

function GestionPage() {
  const [voyageurs, setVoyageurs] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [message, setMessage] = useState("");
  const [selectedVehicule, setSelectedVehicule] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubVoyageurs = onSnapshot(collection(db, "voyageurs"), (snap) => {
      setVoyageurs(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    const unsubVehicules = onSnapshot(collection(db, "vehicules"), (snap) => {
      setVehicules(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubVoyageurs();
      unsubVehicules();
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const getPlacesOccupees = (vehiculeId) =>
    voyageurs
      .filter((v) => v.vehiculeId === vehiculeId)
      .reduce((acc, curr) => acc + (curr.places?.length || 0), 0);

  const groupedVehicules = vehicules.reduce((acc, v) => {
    const dateStr = v.dateDisponible?.toDate
      ? v.dateDisponible.toDate().toLocaleDateString("fr-FR", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })
      : "Date inconnue";
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(v);
    return acc;
  }, {});

  const genererPDF = (vehicule) => {
    const liste = voyageurs.filter((v) => v.vehiculeId === vehicule.id);
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("🚌 Feuille de route", 15, 20);
    doc.setFontSize(11);
    doc.text(`Type : ${vehicule.type}`, 15, 30);
    doc.text(`Immatriculation : ${vehicule.immatriculation}`, 15, 37);
    doc.text(
      `Date : ${vehicule.dateDisponible?.toDate?.().toLocaleDateString()}`,
      15,
      44
    );
    doc.text(`Heure de départ : ${vehicule.heureDepart}`, 15, 51);
    doc.text(`Total places : ${vehicule.placesTotal}`, 15, 58);

    autoTable(doc, {
      startY: 68,
      head: [["Nom", "CIN", "N° Voyageur", "N° Famille", "Places"]],
      body: liste.map((v) => [
        v.nom,
        v.cin,
        v.numeroVoyageur,
        v.numeroFamille,
        Array.isArray(v.places) ? v.places.join(", ") : "-",
      ]),
    });

    doc.save(
      `vehicule-${vehicule.immatriculation}-${new Date()
        .toLocaleDateString()
        .replace(/\//g, "_")}.pdf`
    );
  };

  const handleDemarrer = async (vehicule) => {
    genererPDF(vehicule);
    await updateDoc(doc(db, "vehicules", vehicule.id), { statut: "en route" });
  };

  return (
    <div className="landing-container">
      <nav className="navbar">
        <div className="logo">
          <NavLink to="/admin">
            <img src="/img/logo.png" alt="Logo Admin" />
          </NavLink>
        </div>
        <ul className="nav-links">
          <li>
            <NavLink to="/admin">Accueil</NavLink>
          </li>
          <li>
            <NavLink to="/admin/gestion">Gestion d'Admin</NavLink>
          </li>
        </ul>
        <button className="btn-create" onClick={handleLogout}>
          Se déconnecter
        </button>
      </nav>

      <div className="main-content">
        {message && <div className="alert-success">{message}</div>}

        {/* ✅ Boutons centrés */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            backgroundColor: "#fff",
            padding: "15px 0",
            display: "flex",
            justifyContent: "center",
            gap: "20px",
            marginBottom: "25px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <button
            onClick={() => navigate("/reservation")}
            className="btn-action"
          >
            ➕ Ajouter un voyageur
          </button>
          <button
            onClick={() => navigate("/admin/ajouter-vehicule")}
            className="btn-action"
          >
            🚐 Ajouter un véhicule
          </button>
        </div>

        {/* ✅ Liste des véhicules */}
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", marginBottom: 30 }}>
            🚌 Liste des véhicules
          </h2>
          {Object.entries(groupedVehicules).map(([jour, liste]) => (
            <div key={jour} className="vehicule-group" style={{ marginBottom: 30 }}>
              <h3 style={{ borderBottom: "1px solid #ccc" }}>{jour}</h3>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Immatriculation</th>
                    <th>Départ</th>
                    <th>Places</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {liste.map((v) => (
                    <tr key={v.id}>
                      <td>{v.type}</td>
                      <td>{v.immatriculation}</td>
                      <td>{v.heureDepart}</td>
                      <td>{getPlacesOccupees(v.id)} / {v.placesTotal}</td>
                      <td>
                        <button
                          onClick={() => setSelectedVehicule(v)}
                          className="btn-mini"
                        >
                          🔍 Détail
                        </button>
                        {v.statut === "prévu" && (
                          <button
                            onClick={() => handleDemarrer(v)}
                            className="btn-mini"
                            style={{ marginLeft: 8 }}
                          >
                            📄 Démarrer
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {/* ✅ Modale Détail */}
        {selectedVehicule && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>
                🚐 Voyageurs – {selectedVehicule.type} (
                {selectedVehicule.immatriculation})
              </h3>
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>CIN</th>
                    <th>N° Voyageur</th>
                    <th>N° Famille</th>
                    <th>Places</th>
                  </tr>
                </thead>
                <tbody>
                  {voyageurs
                    .filter((v) => v.vehiculeId === selectedVehicule.id)
                    .map((v) => (
                      <tr key={v.id}>
                        <td>{v.nom}</td>
                        <td>{v.cin}</td>
                        <td>{v.numeroVoyageur}</td>
                        <td>{v.numeroFamille}</td>
                        <td>{Array.isArray(v.places) ? v.places.join(", ") : "-"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <button
                className="cancel-btn"
                onClick={() => setSelectedVehicule(null)}
                style={{ marginTop: 20 }}
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GestionPage;
