"use client";

import { useRef, useState } from "react";
import Image from "next/image";

// Bouton "..." de la carte + fenêtre "Modifier"
export default function EditTaskModal({ task, onUpdated }) {
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  // Le bouton reste gris tant qu'un champ est vide
  const isFormEmpty = title === "" || description === "" || dueDate === "";

  // On remplit les champs avec la tâche actuelle, puis on ouvre la fenêtre
  function openModal() {
    setTitle(task.title);
    setDescription(task.description || "");

    // Le champ date attend "2026-03-09" : on garde les 10 premiers caractères
    let date = "";
    if (task.dueDate) {
      date = task.dueDate.slice(0, 10);
    }
    setDueDate(date);

    setError("");
    dialogRef.current.showModal();
  }

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects/" + task.projectId + "/tasks/" + task.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, dueDate }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Tâche modifiée : on met à jour la liste et on ferme
    onUpdated(result);
    dialogRef.current.close();
  }

  return (
    <>
      {/* Le titre de la tâche est dans aria-label : on sait quelle tâche on modifie */}
      <button
        className="flex shrink-0 border-0 bg-transparent p-0"
        type="button"
        aria-label={"Modifier la tâche " + task.title}
        onClick={openModal}
      >
        <Image src="/icons/see-more.svg" alt="" width={57} height={57} />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={"edit-task-title-" + task.id}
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

        <h2 id={"edit-task-title-" + task.id} className="text-2xl font-semibold text-grey-800">
          Modifier
        </h2>

        <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
          {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
          {error && (
            <p role="alert" className="mb-4 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Il y a une fenêtre par tâche : on ajoute l'id de la tâche pour avoir des id uniques */}
          <label className="mb-2 text-sm" htmlFor={"edit-title-" + task.id}>
            Titre
          </label>
          <input
            id={"edit-title-" + task.id}
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor={"edit-description-" + task.id}>
            Description
          </label>
          <input
            id={"edit-description-" + task.id}
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor={"edit-due-date-" + task.id}>
            Échéance
          </label>
          <input
            id={"edit-due-date-" + task.id}
            type="date"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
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
