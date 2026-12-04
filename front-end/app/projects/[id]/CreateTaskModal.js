"use client";

import { useState } from "react";
import Image from "next/image";
import { getCollaboratorsText, getStatusLabel, getStatusClasses } from "../../utils";

export default function CreateTaskModal({ dialogRef, projectId, people, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  // Id des personnes cochées
  const [assigneeIds, setAssigneeIds] = useState([]);
  const [status, setStatus] = useState("TODO");
  const [error, setError] = useState("");

  // Coche ou décoche une personne
  function toggleAssignee(userId) {
    if (assigneeIds.includes(userId)) {
      setAssigneeIds(assigneeIds.filter((item) => item !== userId));
    } else {
      setAssigneeIds([...assigneeIds, userId]);
    }
  }

  // Le bouton reste gris tant qu'un champ obligatoire est vide
  const isFormEmpty = title === "" || description === "" || dueDate === "";

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects/" + projectId + "/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, dueDate, assigneeIds }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    let task = result;

    // Le backend crée toujours la tâche "À faire" : si un autre statut est choisi, on le change ensuite
    if (status !== "TODO") {
      const updateResponse = await fetch("/api/projects/" + projectId + "/tasks/" + task.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (updateResponse.ok) {
        task = await updateResponse.json();
      }
    }

    // Tâche créée : on l'ajoute à la liste, on vide les champs et on ferme
    onCreated(task);
    setTitle("");
    setDescription("");
    setDueDate("");
    setAssigneeIds([]);
    setStatus("TODO");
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
