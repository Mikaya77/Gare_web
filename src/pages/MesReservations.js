import React, { useEffect, useState } from "react";
import { auth, db } from "../firebaseConfig";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot
} from "firebase/firestore";
import "./AdminPage.css";

function MesReservations() {
  const [reservations, setReservations] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const unsubscribe = onSnapshot(collection(db, "voyageurs"), (snapshot) => {
      const data = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((v) => v.uid === user.uid); // ✅ ne garde que les réservations de l'utilisateur connecté

      setReservations(data);
    });

    return () => unsubscribe();
  }, [user]);

  const annulerReservation = async (id) => {
    if (window.confirm("Voulez-vous annuler cette réservation ?")) {
      try {
        await deleteDoc(doc(db, "voyageurs", id));
      } catch (e) {
        alert("Erreur lors de l'annulation");
        console.error(e);
      }
    }
  };

  return (
    <div className="main-content">
      <h2 style={{ marginBottom: 20, textAlign: "center" }}>🧾 Mes Réservations</h2>

      {reservations.length === 0 ? (
        <p style={{ textAlign: "center" }}>Aucune réservation trouvée.</p>
      ) : (
        <table className="styled-table">
          <thead>
            <tr>
              <th>Destination</th>
              <th>Date</th>
              <th>Places</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((res) => (
              <tr key={res.id}>
                <td>{res.destination}</td>
                <td>
                  {res.date?.seconds
                    ? new Date(res.date.seconds * 1000).toLocaleDateString()
                    : "Date invalide"}
                </td>
                <td>{Array.isArray(res.places) ? res.places.join(", ") : "-"}</td>
                <td>
                  <button
                    className="btn-mini btn-delete"
                    onClick={() => annulerReservation(res.id)}
                  >
                    🗑️ Annuler
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default MesReservations;
