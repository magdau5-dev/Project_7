"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getCollaboratorsText } from "../utils";

export default function CreateProjectModal({ dialogRef, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  // Emails des collaborateurs cochés
  const [contributors, setContributors] = useState([]);
  // Texte tapé dans la recherche et utilisateurs trouvés
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  // Personne connectée : elle sera propriétaire du projet
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/profile");
      const data = await response.json();
      if (response.ok) {
        setCurrentUser(data);
      }
    }

    loadUser();
  }, []);

  // Le bouton reste gris tant qu'un champ obligatoire est vide
  const isFormEmpty = name === "" || description === "";

  async function handleSearch(event) {
    const text = event.target.value;
    setSearch(text);

    // Le backend cherche à partir de 2 lettres
    if (text.length < 2) {
      setUsers([]);
      return;
    }

    const response = await fetch("/api/users/search?query=" + encodeURIComponent(text));
    const data = await response.json();
    if (response.ok) {
      // On enlève la personne connectée : elle est déjà propriétaire du projet
      let found = data;
      if (currentUser) {
        found = data.filter((user) => user.id !== currentUser.id);
      }
      setUsers(found);
    }
  }

  // Coche ou décoche un collaborateur
  function toggleContributor(email) {
    if (contributors.includes(email)) {
      setContributors(contributors.filter((item) => item !== email));
    } else {
      setContributors([...contributors, email]);
    }
  }

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, contributors }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Projet créé : on l'ajoute à la liste, on vide les champs et on ferme
    onCreated(result);
    setName("");
    setDescription("");
    setContributors([]);
    setSearch("");
    setUsers([]);
    dialogRef.current.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-project-title"
      className="m-auto w-full max-w-149.5 rounded-[10px] border-0 bg-white px-6 py-10 backdrop:bg-black/50 md:px-18.25 md:py-19.75"
    >
      <button
        className="absolute top-9.25 right-9.25 border-0 bg-transparent"
        type="button"
        aria-label="Fermer"
        onClick={() => dialogRef.current.close()}
      >
        <Image src="/icons/close.svg" alt="" width={14} height={14} />
      </button>

      <h2 id="create-project-title" className="text-2xl font-semibold text-grey-800">
        Créer un projet
      </h2>

      <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
        {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <label className="mb-2 text-sm" htmlFor="project-name">
          Titre*
        </label>
        <input
          id="project-name"
          type="text"
          required
          className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="mb-2 text-sm" htmlFor="project-description">
          Description*
        </label>
        <input
          id="project-description"
          type="text"
          required
          className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* fieldset + legend : regroupe les cases à cocher sous le titre "Contributeurs" */}
        <fieldset className="mb-6 border-0">
          <legend className="mb-2 text-sm">Contributeurs</legend>
          {/* details + summary : la liste s'ouvre et se ferme au clic */}
          <details className="rounded border border-solid border-grey-200 bg-white">
            <summary className="flex h-13.25 cursor-pointer items-center justify-between px-4 text-xs text-grey-600">
              {getCollaboratorsText(contributors.length)}
              <Image className="rotate-180" src="/icons/chevron.svg" alt="" width={17} height={9} />
            </summary>
            <div className="px-4 pb-4">
              <input
                type="search"
                aria-label="Rechercher un collaborateur"
                className="h-10 w-full rounded border border-solid border-grey-200 bg-white px-3 text-sm"
                value={search}
                onChange={handleSearch}
              />
              {users.map((user) => (
                <label key={user.id} className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-orange"
                    checked={contributors.includes(user.email)}
                    onChange={() => toggleContributor(user.email)}
                  />
                  {user.name || user.email}
                </label>
              ))}
            </div>
          </details>
        </fieldset>

        <button
          className={isFormEmpty ? "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-200 px-6 text-base text-grey-400" : "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"}
          type="submit"
          disabled={isFormEmpty}
        >
          Ajouter un projet
        </button>
      </form>
    </dialog>
  );
}
