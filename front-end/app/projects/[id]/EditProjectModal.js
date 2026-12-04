"use client";

import { useRef, useState } from "react";
import Image from "next/image";

// Lien "Modifier" à côté du nom du projet + fenêtre "Modifier un projet"
export default function EditProjectModal({ project, onUpdated }) {
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  // Le bouton reste gris tant qu'un champ obligatoire est vide
  const isFormEmpty = name === "" || description === "";

  // On remplit les champs avec le projet actuel, puis on ouvre la fenêtre
  function openModal() {
    setName(project.name);
    setDescription(project.description || "");
    setError("");
    dialogRef.current.showModal();
  }

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects/" + project.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Projet modifié : on met à jour la page et on ferme
    onUpdated(result);
    dialogRef.current.close();
  }

  return (
    <>
      {/* Texte en orange-dark : l'orange de la maquette n'est pas assez contrasté */}
      <button
        className="border-0 bg-transparent p-0 text-sm text-orange-dark underline"
        type="button"
        onClick={openModal}
      >
        Modifier
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="edit-project-title"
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

        <h2 id="edit-project-title" className="text-2xl font-semibold text-grey-800">
          Modifier un projet
        </h2>

        <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
          {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
          {error && (
            <p role="alert" className="mb-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <label className="mb-2 text-sm" htmlFor="edit-project-name">
            Titre*
          </label>
          <input
            id="edit-project-name"
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="edit-project-description">
            Description*
          </label>
          <input
            id="edit-project-description"
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button
            className={isFormEmpty ? "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-200 px-18.5 text-base text-grey-400" : "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-800 px-18.5 text-base text-white"}
            type="submit"
            disabled={isFormEmpty}
          >
            Enregistrer
          </button>
        </form>
      </dialog>
    </>
  );
}
