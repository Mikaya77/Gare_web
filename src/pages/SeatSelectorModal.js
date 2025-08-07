// src/pages/SeatSelectorModal.js
import React, { useState, useEffect } from "react";
import { db } from "../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import VoyageurFormModal from "./VoyageurFormModal";
import "./SeatSelectorModal.css";

function SeatSelectorModal({ vehicule, onClose }) {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [placesPrises, setPlacesPrises] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const prixParPlace = 60000;

  useEffect(() => {
    const fetchVoyageurs = async () => {
      const snap = await getDocs(collection(db, "voyageurs"));
      const data = snap.docs.map(doc => doc.data());
      const prises = data
        .filter(v => v.vehiculeId === vehicule.id)
        .flatMap(v => v.places || []);
      setPlacesPrises(prises);
    };
    fetchVoyageurs();
  }, [vehicule.id]);

  const toggleSeat = (num) => {
    if (!num || num === "driver" || placesPrises.includes(num)) return;
    if (selectedSeats.includes(num)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== num));
    } else {
      setSelectedSeats([...selectedSeats, num]);
    }
  };

  const handleValider = () => {
    if (selectedSeats.length === 0) {
      alert("Veuillez sélectionner au moins une place.");
      return;
    }
    setShowForm(true); // ouvre le formulaire voyageur
  };

  const isIndisponible = (num) => placesPrises.includes(num);

  const layout = [
    ["driver", "", "1", "2"],
    ["3", "4", "5", "6"],
    ["7", "8", "", "9"],
    ["10", "11", "", "12"],
    ["13", "14", "15", "16"],
  ];

  return (
    <div className="modal-overlay">
      <div className="modal seat-modal">
        <h3>🎫 Sélection de sièges</h3>
        <p>
          <strong>{vehicule?.depart || "Morondava"}</strong> → <strong>{vehicule?.arrivee || "Antananarivo"}</strong><br />
          {vehicule?.dateDisponible?.toDate?.().toDateString()} — {vehicule?.heureDepart}
        </p>

        <div className="legend">
          <span><span className="legend-box disponible" /> Disponible</span>
          <span><span className="legend-box selected" /> Sélection</span>
          <span><span className="legend-box indisponible" /> Indisponible</span>
        </div>

        <div className="seats-grid">
          {layout.map((row, i) => (
            <div className="seat-row" key={i}>
              {row.map((num, j) => {
                if (!num) return <div key={j} className="seat empty" />;
                if (num === "driver") {
                  return (
                    <div className="seat driver-icon large" key={j}>
                      <img src="/img/vol.png" alt="Chauffeur" />
                    </div>
                  );
                }
                const selected = selectedSeats.includes(num);
                const disabled = isIndisponible(num);
                return (
                  <button
                    key={j}
                    className={`seat ${selected ? "selected" : ""}`}
                    disabled={disabled}
                    onClick={() => toggleSeat(num)}
                  >
                    {disabled ? "X" : num}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="summary">
          <p>Places sélectionnées : <strong>{selectedSeats.join(", ") || "aucune"}</strong></p>
          <p>Total : <strong>Ar {selectedSeats.length * prixParPlace}</strong></p>
        </div>

        <div className="actions">
          <button className="cancel-btn" onClick={onClose}>Annuler</button>
          <button className="search-btn" onClick={handleValider}>Valider</button>
        </div>
      </div>

      {/* Formulaire voyageur connecté aux places sélectionnées */}
      {showForm && (
        <VoyageurFormModal
          trajet={vehicule}
          places={selectedSeats}
          onClose={(nouvellesPlaces = []) => {
            setShowForm(false);
            setPlacesPrises((prev) => [...prev, ...nouvellesPlaces]);
            setSelectedSeats([]);
          }}
        />
      )}
    </div>
  );
}

export default SeatSelectorModal;
