"use client";

import { useState } from "react";
import Image from "next/image";

export default function CreateTaskModal({ dialogRef, projectId, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  // Le bouton reste gris tant qu'un champ obligatoire est vide
  const isFormEmpty = title === "" || description === "" || dueDate === "";

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects/" + projectId + "/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, dueDate }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Tâche créée : on l'ajoute à la liste, on vide les champs et on ferme
    onCreated(result);
    setTitle("");
    setDescription("");
    setDueDate("");
    dialogRef.current.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-task-title"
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

      <h2 id="create-task-title" className="text-2xl font-semibold text-grey-800">
        Créer une tâche
      </h2>

      <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
        {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <label className="mb-2 text-sm" htmlFor="task-title">
          Titre*
        </label>
        <input
          id="task-title"
          type="text"
          required
          className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label className="mb-2 text-sm" htmlFor="task-description">
          Description*
        </label>
        <input
          id="task-description"
          type="text"
          required
          className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* type='date' : le navigateur affiche un calendrier pour choisir la date */}
        <label className="mb-2 text-sm" htmlFor="task-due-date">
          Échéance*
        </label>
        <input
          id="task-due-date"
          type="date"
          required
          className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <button
          className={isFormEmpty ? "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-200 px-6 text-base text-grey-400" : "mt-8 h-12.5 self-start rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"}
          type="submit"
          disabled={isFormEmpty}
        >
          + Ajouter une tâche
        </button>
      </form>
    </dialog>
  );
}
