// src/pages/ReservePage.js
import React, { useState, useEffect } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import SeatSelectorModal from "./SeatSelectorModal";
import "./ReservePage.css";

function ReservePage() {
  const user = auth.currentUser;
  const [depart, setDepart] = useState("Morondava");
  const [arrivee, setArrivee] = useState("Antananarivo");
  const [date, setDate] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [resultats, setResultats] = useState([]);
  const [selectedVehicule, setSelectedVehicule] = useState(null);
  const [voyageurs, setVoyageurs] = useState([]);

  const fetchVoyageurs = async () => {
    const snap = await getDocs(collection(db, "voyageurs"));
    const data = snap.docs.map((doc) => doc.data());
    setVoyageurs(data);
  };

  useEffect(() => {
    fetchVoyageurs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) return alert("Veuillez choisir une date");
    if (!user) return (window.location.href = "/login");

    const snapshot = await getDocs(collection(db, "vehicules"));
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const filtres = data.filter((v) => {
      const d = v.dateDisponible?.toDate?.().toISOString().split("T")[0];
      return d === date && v.statut !== "terminé";
    });

    setResultats(filtres);
    setShowModal(true);
  };

  const getPlacesOccupees = (vehiculeId) => {
    return voyageurs
      .filter((v) => v.vehiculeId === vehiculeId)
      .reduce((acc, curr) => acc + (curr.places?.length || 0), 0);
  };

  const handleReservationComplete = async () => {
    await fetchVoyageurs();
  };

  return (
    <div className="reserve-page">
      <div className={showModal ? "blurred" : ""}>
        <div className="banner">
          <img src="/img/sp2.png" alt="Sprinter" />
          <div className="banner-content">
            <div className="banner-text-side">
              <h1>Réservez Votre Place</h1>
              <p>Voyage Morondava → Antananarivo</p>
            </div>

            <form className="banner-form" onSubmit={handleSubmit}>
              <label>Départ</label>
              <input type="text" value={depart} onChange={(e) => setDepart(e.target.value)} required />

              <label>Arrivée</label>
              <input type="text" value={arrivee} onChange={(e) => setArrivee(e.target.value)} required />

              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

              <button type="submit" className="search-btn">Rechercher</button>
            </form>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>🚌 véhicules disponibles le {date}</h3>

            {resultats.length === 0 ? (
              <p>Aucun véhicule disponible pour ce jour.</p>
            ) : (
              resultats.map((v) => {
                const placesOccupees = getPlacesOccupees(v.id);
                return (
                  <div key={v.id} style={{
                    backgroundColor: "#f9f9f9",
                    border: "1px solid #ddd",
                    padding: "15px 20px",
                    borderRadius: "8px",
                    marginBottom: "15px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <div>
                      <strong>{v.type}</strong> ({v.immatriculation})<br />
                      🕒 {v.heureDepart} — 📅 {v.dateDisponible?.toDate?.().toLocaleDateString()}<br />
                       {v.placesTotal - placesOccupees} / {v.placesTotal} places
                    </div>
                    <div>
                      <button
                        className="search-btn"
                        onClick={() => setSelectedVehicule(v)}
                        style={{ width: "120px" }}
                      >
                        Réserver
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            <button
              onClick={() => setShowModal(false)}
              className="search-btn"
              style={{ marginTop: "20px" }}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {selectedVehicule && (
        <SeatSelectorModal
          vehicule={selectedVehicule}
          onClose={() => {
            setSelectedVehicule(null);
            handleReservationComplete();
          }}
        />
      )}
    </div>
  );
}

export default ReservePage;
