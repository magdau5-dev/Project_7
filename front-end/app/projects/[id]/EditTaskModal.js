"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { getCollaboratorsText, getStatusLabel, getStatusClasses } from "../../utils";

// Bouton "..." de la carte + fenêtre "Modifier"
export default function EditTaskModal({ task, people, onUpdated, onDeleted }) {
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  // Id des personnes cochées
  const [assigneeIds, setAssigneeIds] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  // Coche ou décoche une personne
  function toggleAssignee(userId) {
    if (assigneeIds.includes(userId)) {
      setAssigneeIds(assigneeIds.filter((item) => item !== userId));
    } else {
      setAssigneeIds([...assigneeIds, userId]);
    }
  }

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

    // On coche les personnes déjà assignées à la tâche
    const ids = [];
    for (const assignee of task.assignees) {
      ids.push(assignee.user.id);
    }
    setAssigneeIds(ids);

    setStatus(task.status);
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
      body: JSON.stringify({ title, description, dueDate, assigneeIds, status }),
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

  async function handleDelete() {
    // Le navigateur demande de confirmer : OK = true, Annuler = false
    const confirmed = window.confirm("Supprimer cette tâche ?");
    if (!confirmed) {
      return;
    }
    setError("");

    const response = await fetch("/api/projects/" + task.projectId + "/tasks/" + task.id, {
      method: "DELETE",
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Tâche supprimée : on ferme et on l'enlève de la liste
    dialogRef.current.close();
    onDeleted(task.id);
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

          {/* fieldset + legend : regroupe les cases à cocher sous le titre "Assigné à" */}
          <fieldset className="mb-6 border-0">
            <legend className="mb-2 text-sm">Assigné à :</legend>
            {/* details + summary : la liste s'ouvre et se ferme au clic */}
            <details className="rounded border border-solid border-grey-200 bg-white">
              <summary className="flex h-13.25 cursor-pointer items-center justify-between px-4 text-xs text-grey-600">
                {getCollaboratorsText(assigneeIds.length)}
                <Image className="rotate-180" src="/icons/chevron.svg" alt="" width={17} height={9} />
              </summary>
              <div className="px-4 pb-4">
                {people.map((person) => (
                  <label key={person.id} className="mt-3 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="accent-orange"
                      checked={assigneeIds.includes(person.id)}
                      onChange={() => toggleAssignee(person.id)}
                    />
                    {person.name || person.email}
                  </label>
                ))}
              </div>
            </details>
          </fieldset>

          <fieldset className="border-0">
            <legend className="mb-4 text-sm">Statut :</legend>
            <div className="flex flex-wrap gap-2">
              {["TODO", "IN_PROGRESS", "DONE"].map((item) => (
                // aria-pressed : le lecteur d'écran annonce le statut choisi
                <button
                  key={item}
                  className={status === item ? getStatusClasses(item) + " border-2 border-solid border-current" : getStatusClasses(item) + " border-2 border-solid border-transparent"}
                  type="button"
                  aria-pressed={status === item}
                  onClick={() => setStatus(item)}
                >
                  {getStatusLabel(item)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              className={isFormEmpty ? "h-12.5 rounded-[10px] border-0 bg-grey-200 px-18.5 text-base text-grey-400" : "h-12.5 rounded-[10px] border-0 bg-grey-800 px-18.5 text-base text-white"}
              type="submit"
              disabled={isFormEmpty}
            >
              Enregistrer
            </button>
            {/* Texte en orange-dark : l'orange de la maquette n'est pas assez contrasté sur blanc */}
            <button
              className="h-12.5 rounded-[10px] border border-solid border-orange bg-white px-18.5 text-base text-orange-dark"
              type="button"
              onClick={handleDelete}
            >
              Supprimer
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
