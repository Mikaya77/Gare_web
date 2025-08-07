import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { email, password, confirmPassword } = formData;

    if (!email || !password || !confirmPassword) {
      return setError("Tous les champs sont requis !");
    }

    if (password !== confirmPassword) {
      return setError("Les mots de passe ne correspondent pas !");
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        role: "user"
      });

      navigate("/dashboard");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("Cet email est déjà utilisé.");
      } else {
        setError("Erreur : " + err.message);
      }
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>Créer un compte</h2>
        {error && <p className="error-message">{error}</p>}

        <label>Email :</label>
        <input
          type="email"
          name="email"
          placeholder="exemple@email.com"
          onChange={handleChange}
        />

        <label>Mot de passe :</label>
        <input
          type="password"
          name="password"
          placeholder="Mot de passe"
          onChange={handleChange}
        />

        <label>Confirmez le mot de passe :</label>
        <input
          type="password"
          name="confirmPassword"
          placeholder="Répétez le mot de passe"
          onChange={handleChange}
        />

        <button type="submit">S'inscrire</button>
        <p>
          Déjà inscrit ?{" "}
          <span onClick={() => navigate("/login")}>Se connecter</span>
        </p>
      </form>
    </div>
  );
}

export default Register;
