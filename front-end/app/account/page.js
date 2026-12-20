"use client";

import { useEffect, useState } from "react";
import { useUser } from "../UserContext";

// Le backend garde un seul champ "name" : "Alice Martin"
// "Alice Martin" → "Alice"
function getFirstName(name) {
  if (!name) {
    return "";
  }
  const words = name.split(" ");
  return words[0];
}

// "Alice Martin" → "Martin"
function getLastName(name) {
  if (!name) {
    return "";
  }
  const words = name.split(" ");
  return words.slice(1).join(" ");
}

export default function AccountPage() {
  // Context : pour donner la personne modifiée au Header (initiales)
  const { setUser } = useUser();
  // Nom affiché sous le titre
  const [fullName, setFullName] = useState("");
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  // Le backend demande l'ancien mot de passe pour en mettre un nouveau
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  // Message affiché quand l'enregistrement a réussi
  const [success, setSuccess] = useState("");

  // Le bouton reste gris tant que l'email est vide
  const isFormEmpty = email === "";

  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/profile");
      const data = await response.json();
      if (response.ok) {
        setFullName(data.name || "");
        setFirstName(getFirstName(data.name));
        setLastName(getLastName(data.name));
        setEmail(data.email);
      } else {
        setError(data.message);
      }
    }

    loadUser();
  }, []);

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");
    setSuccess("");

    // On remet le prénom et le nom ensemble pour le backend
    const name = firstName + " " + lastName;

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Le nouveau nom s'affiche sous le titre
    setFullName(result.name || "");
    // On range la personne modifiée dans le Context :
    // le Header affiche tout de suite les nouvelles initiales
    setUser(result);

    // Mot de passe : seulement si l'utilisateur a rempli un des deux champs
    // (s'il en manque un, le backend renvoie le message d'erreur)
    if (currentPassword !== "" || newPassword !== "") {
      const passwordResponse = await fetch("/api/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!passwordResponse.ok) {
        const passwordResult = await passwordResponse.json();
        setError(passwordResult.message);
        return;
      }

      // Mot de passe changé : on vide les deux champs
      setCurrentPassword("");
      setNewPassword("");
    }

    // Tout est enregistré : on le dit à l'utilisateur
    setSuccess("Vos informations ont été modifiées.");
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-14 lg:px-25">
      <section className="rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-10 md:px-14.75">
        <h1 className="text-lg font-semibold text-grey-800">Mon compte</h1>
        <p className="mt-2 text-grey-600">{fullName}</p>

        <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
          {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
          {error && (
            <p role="alert" className="mb-4 text-sm text-red-700">
              {error}
            </p>
          )}
          {/* role='status' : le lecteur d'écran lit le message sans couper ce qu'il dit */}
          {success && (
            <p role="status" className="mb-4 text-sm text-green-700">
              {success}
            </p>
          )}

          {/* autoComplete : le navigateur peut proposer de remplir le champ */}
          <label className="mb-2 text-sm" htmlFor="account-last-name">
            Nom
          </label>
          <input
            id="account-last-name"
            type="text"
            autoComplete="family-name"
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="account-first-name">
            Prénom
          </label>
          <input
            id="account-first-name"
            type="text"
            autoComplete="given-name"
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="account-email">
            Email
          </label>
          <input
            id="account-email"
            type="email"
            autoComplete="email"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="account-current-password">
            Mot de passe actuel
          </label>
          <input
            id="account-current-password"
            type="password"
            autoComplete="current-password"
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="account-new-password">
            Nouveau mot de passe
          </label>
          <input
            id="account-new-password"
            type="password"
            autoComplete="new-password"
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <button
            className={isFormEmpty ? "mt-4 h-12.5 self-start rounded-[10px] border-0 bg-grey-200 px-7.5 text-base text-grey-400" : "mt-4 h-12.5 self-start rounded-[10px] border-0 bg-grey-800 px-7.5 text-base text-white"}
            type="submit"
            disabled={isFormEmpty}
          >
            Modifier les informations
          </button>
        </form>
      </section>
    </main>
  );
}
