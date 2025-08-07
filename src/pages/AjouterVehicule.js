// src/pages/AjouterVehicule.js
import React, { useState, useEffect } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  doc,
} from "firebase/firestore";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./AdminPage.css";

function AjouterVehicule() {
  const [vehicules, setVehicules] = useState([]);
  const [voyageurs, setVoyageurs] = useState([]);
  const [immatriculation, setImmatriculation] = useState("");
  const [typeVehicule, setTypeVehicule] = useState("");
  const [placesTotal, setPlacesTotal] = useState("");
  const [dateDisponible, setDateDisponible] = useState("");
  const [heureDepart, setHeureDepart] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedVehicule, setSelectedVehicule] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubVehicules = onSnapshot(collection(db, "vehicules"), (snap) => {
      setVehicules(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    const unsubVoyageurs = onSnapshot(collection(db, "voyageurs"), (snap) => {
      setVoyageurs(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubVehicules();
      unsubVoyageurs();
    };
  }, []);

  const ajouterVehicule = async () => {
    if (!immatriculation || !typeVehicule || !placesTotal || !dateDisponible || !heureDepart) {
      return alert("Tous les champs sont requis !");
    }

    const places = parseInt(placesTotal);
    if (isNaN(places) || places <= 0) {
      return alert("Nombre de places invalide !");
    }

    const sameDayCount = vehicules.filter(v =>
      v.dateDisponible?.toDate?.().toDateString() === new Date(dateDisponible).toDateString()
    ).length;

    if (sameDayCount >= 2) {
      return alert("❌ Vous ne pouvez ajouter que 2 véhicules par jour !");
    }

    try {
      setLoading(true);
      await addDoc(collection(db, "vehicules"), {
        immatriculation: immatriculation.trim(),
        type: typeVehicule.trim(),
        placesTotal: places,
        placesReservees: 0,
        dateDisponible: new Date(dateDisponible),
        heureDepart: heureDepart.trim(),
        statut: "prévu",
      });

      setImmatriculation("");
      setTypeVehicule("");
      setPlacesTotal("");
      setDateDisponible("");
      setHeureDepart("");
      setMessage("✅ Véhicule ajouté avec succès !");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      alert("Erreur : " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const supprimerVehicule = async (id) => {
    try {
      await deleteDoc(doc(db, "vehicules", id));
    } catch (e) {
      alert("Erreur suppression : " + e.message);
    }
  };

  const handleDemarrer = async (vehicule) => {
    genererPDF(vehicule);
    await updateDoc(doc(db, "vehicules", vehicule.id), { statut: "en route" });
  };

  const getPlacesDetails = (vehiculeId) => {
    return voyageurs
      .filter((v) => v.vehiculeId === vehiculeId)
      .flatMap((v) => v.places || []);
  };

  const genererPDF = (vehicule) => {
    const liste = voyageurs.filter(v => v.vehiculeId === vehicule.id);
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("🚌 Feuille de route", 15, 20);
    doc.setFontSize(11);
    doc.text(`Type : ${vehicule.type}`, 15, 30);
    doc.text(`Immatriculation : ${vehicule.immatriculation}`, 15, 37);
    doc.text(`Date : ${vehicule.dateDisponible?.toDate?.().toLocaleDateString()}`, 15, 44);
    doc.text(`Heure départ : ${vehicule.heureDepart}`, 15, 51);
    doc.text(`Places totales : ${vehicule.placesTotal}`, 15, 58);

    autoTable(doc, {
      startY: 68,
      head: [["Nom", "CIN", "N° Voyageur", "N° Famille", "Places"]],
      body: liste.map((v) => [
        v.nom,
        v.cin,
        v.numeroVoyageur,
        v.numeroFamille,
        v.places?.join(", ") || "-"
      ]),
    });

    doc.save(`vehicule-${vehicule.immatriculation}-${new Date().toLocaleDateString().replace(/\//g, "_")}.pdf`);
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
          <li><NavLink to="/admin">Accueil</NavLink></li>
          <li><NavLink to="/admin/gestion">Gestion d'Admin</NavLink></li>
        </ul>
        <button className="btn-create" onClick={() => navigate("/")}>Se déconnecter</button>
      </nav>

      <div className="main-content">
        <h2>🚐 Ajouter un véhicule</h2>

        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input placeholder="Immatriculation" value={immatriculation} onChange={(e) => setImmatriculation(e.target.value)} />
          <input placeholder="Type (ex: Sprinter)" value={typeVehicule} onChange={(e) => setTypeVehicule(e.target.value)} />
          <input type="number" placeholder="Nombre de places" value={placesTotal} onChange={(e) => setPlacesTotal(e.target.value)} />
          <input type="date" value={dateDisponible} onChange={(e) => setDateDisponible(e.target.value)} />
          <input type="time" value={heureDepart} onChange={(e) => setHeureDepart(e.target.value)} />
          <button onClick={ajouterVehicule} className="btn-action" disabled={loading}>
            {loading ? "Ajout..." : "➕ Ajouter véhicule"}
          </button>
        </div>

        {message && <div className="alert-success">{message}</div>}

        <h3>🚌 Liste des véhicules</h3>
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
            {vehicules.map((v) => (
              <tr key={v.id}>
                <td>{v.type}</td>
                <td>{v.immatriculation}</td>
                <td>{v.heureDepart}</td>
                <td>{getPlacesDetails(v.id).join(", ") || "0"}</td>
                <td>
                  <button className="btn-mini" onClick={() => setSelectedVehicule(v)}>🔍 Détail</button>
                  {v.statut === "prévu" && (
                    <button className="btn-mini" style={{ marginLeft: 8 }} onClick={() => handleDemarrer(v)}>📄 Démarrer</button>
                  )}
                  <button className="btn-mini btn-delete" style={{ marginLeft: 8 }} onClick={() => supprimerVehicule(v.id)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/*  Modale : Liste des voyageurs du véhicule sélectionné */}
        {selectedVehicule && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>🧍 Liste des voyageurs pour {selectedVehicule.type} ({selectedVehicule.immatriculation})</h3>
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
                    .filter(v => v.vehiculeId === selectedVehicule.id)
                    .map((v) => (
                      <tr key={v.id}>
                        <td>{v.nom}</td>
                        <td>{v.cin}</td>
                        <td>{v.numeroVoyageur}</td>
                        <td>{v.numeroFamille}</td>
                        <td>{v.places?.join(", ") || "-"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <button className="cancel-btn" style={{ marginTop: 20 }} onClick={() => setSelectedVehicule(null)}>Fermer</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AjouterVehicule;
