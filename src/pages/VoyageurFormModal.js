import React, { useState } from "react";
import { auth, db } from "../firebaseConfig";
import { collection, addDoc } from "firebase/firestore";
import "./ReservePage.css";

function VoyageurFormModal({ trajet, places, onClose }) {
  const [nom, setNom] = useState("");
  const [cin, setCin] = useState("");
  const [numeroVoyageur, setNumeroVoyageur] = useState("");
  const [numeroFamille, setNumeroFamille] = useState("");
  const [message, setMessage] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  const prixParPlace = 60000;
  const total = places.length * prixParPlace;

  const ajouterVoyageur = async () => {
    if (!nom || !cin || !numeroVoyageur || !numeroFamille) {
      return alert("Tous les champs sont requis !");
    }

    const user = auth.currentUser;
    if (!user) {
      return alert("Utilisateur non connecté");
    }

    try {
      await addDoc(collection(db, "voyageurs"), {
        uid: user.uid, // ✅ Lier à l’utilisateur connecté
        nom,
        cin,
        numeroVoyageur,
        numeroFamille,
        destination: trajet?.arrivee || "Antananarivo",
        date: trajet?.dateDisponible?.toDate() || new Date(),
        vehiculeId: trajet?.id || null,
        places: places || []
      });

      setMessage("✅ Voyageur ajouté avec succès !");
      setShowPayment(true); // 👉 Affiche la modale de paiement
    } catch (error) {
      alert("Erreur lors de l'ajout du voyageur");
      console.error(error);
    }
  };

  const finaliser = () => {
    setShowPayment(false);
    onClose(places); // Ferme la modale et transmet les places sélectionnées
  };

  return (
    <div className="modal-overlay">
      {!showPayment ? (
        <div className="modal">
          <h3>🧍 Informations du voyageur</h3>
          <p>
            Destination : <strong>{trajet?.arrivee}</strong><br />
            Date : <strong>{trajet?.dateDisponible?.toDate?.().toLocaleDateString()}</strong><br />
            Places : <strong>{places.join(", ")}</strong>
          </p>

          <input placeholder="Nom complet" value={nom} onChange={(e) => setNom(e.target.value)} />
          <input placeholder="Numéro CIN" value={cin} onChange={(e) => setCin(e.target.value)} />
          <input placeholder="Numéro du voyageur" value={numeroVoyageur} onChange={(e) => setNumeroVoyageur(e.target.value)} />
          <input placeholder="Numéro de la famille" value={numeroFamille} onChange={(e) => setNumeroFamille(e.target.value)} />

          <button className="search-btn" onClick={ajouterVoyageur}>📩 Enregistrer</button>
          <button className="cancel-btn" style={{ marginTop: "10px" }} onClick={() => onClose([])}>Annuler</button>

          {message && <div className="alert-success" style={{ marginTop: "10px" }}>{message}</div>}
        </div>
      ) : (
        <div className="modal">
          <h3>💰 Paiement manuel</h3>
          <p>
            Vous avez réservé <strong>{places.length}</strong> siège(s)<br />
            Montant total à payer : <strong>{total.toLocaleString()} Ar</strong><br />
            Envoyez le paiement par mobile money au numéro suivant :
          </p>

          <div style={{
            backgroundColor: "#f9f9f9",
            padding: "12px",
            borderRadius: "8px",
            fontSize: "17px",
            fontWeight: "bold",
            margin: "15px 0",
            color: "#333"
          }}>
            📱 033 15 765 98
          </div>

          <p style={{ fontSize: "13px", color: "#666", marginTop: "-8px" }}>
            Merci d’envoyer la preuve de paiement à notre équipe pour validation.
          </p>

          <button className="search-btn" onClick={finaliser} style={{ marginTop: "20px" }}>✅ OK, j’ai compris</button>
        </div>
      )}
    </div>
  );
}

export default VoyageurFormModal;
