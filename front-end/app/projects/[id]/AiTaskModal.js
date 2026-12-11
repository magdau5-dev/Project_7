"use client";

import { useRef, useState } from "react";
import Image from "next/image";

// Bouton "IA" + fenêtre où l'IA propose des tâches pour le projet
export default function AiTaskModal({ project, onCreated }) {
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  // Texte tapé par l'utilisateur
  const [prompt, setPrompt] = useState("");
  // Tâches proposées par l'IA
  const [tasks, setTasks] = useState([]);
  // Numéro de la carte en cours de modification (-1 = aucune)
  const [editingIndex, setEditingIndex] = useState(-1);
  // Vrai pendant que l'IA ou le serveur travaille
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/ai-tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: prompt,
        projectName: project.name,
        projectDescription: project.description,
      }),
    });
    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // On affiche les tâches proposées et on vide le champ
    setTasks(result);
    setEditingIndex(-1);
    setPrompt("");
  }

  // Enlève une tâche proposée de la liste
  function removeTask(index) {
    setTasks(tasks.filter((item, i) => i !== index));
    setEditingIndex(-1);
  }

  // Ouvre ou ferme la modification d'une carte
  function toggleEdit(index) {
    if (editingIndex === index) {
      setEditingIndex(-1);
    } else {
      setEditingIndex(index);
    }
  }

  // Remplace le titre et la description d'une tâche proposée
  function changeTask(index, newTitle, newDescription) {
    const newTasks = tasks.map((item, i) => {
      if (i === index) {
        return { title: newTitle, description: newDescription };
      }
      return item;
    });
    setTasks(newTasks);
  }

  // Crée les tâches proposées dans le projet, une par une
  async function handleAdd() {
    setError("");
    setLoading(true);
    const createdTasks = [];

    for (const task of tasks) {
      const response = await fetch("/api/projects/" + project.id + "/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: task.title, description: task.description }),
      });
      const result = await response.json();

      if (!response.ok) {
        // On s'arrête à la première erreur (titre trop court...)
        setError(result.message);
        break;
      }
      createdTasks.push(result);
    }

    setLoading(false);
    // Les tâches créées apparaissent sur la page du projet
    onCreated(createdTasks);

    // On garde dans la fenêtre seulement les tâches pas encore créées
    const remainingTasks = tasks.slice(createdTasks.length);
    setTasks(remainingTasks);
    setEditingIndex(-1);

    // Tout est créé : on ferme la fenêtre
    if (remainingTasks.length === 0) {
      dialogRef.current.close();
    }
  }

  // Le titre change quand l'IA a proposé des tâches
  let title = "Créer une tâche";
  if (tasks.length > 0) {
    title = "Vos tâches...";
  }

  // Le bouton d'envoi est inactif si le champ est vide ou si l'IA travaille
  const isDisabled = prompt === "" || loading;

  return (
    <>
      {/* Orange foncé : texte blanc lisible (contraste 5,7:1, WCAG AA) */}
      <button
        className="flex h-12.5 items-center justify-center gap-2.5 rounded-[10px] border-0 bg-orange-dark px-6 text-base text-white"
        type="button"
        aria-label="Créer des tâches avec l'IA"
        onClick={() => dialogRef.current.showModal()}
      >
        <Image src="/icons/star-white.svg" alt="" width={18} height={18} />
        IA
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="ai-task-title"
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

        <div className="flex items-center gap-2">
          <Image src="/icons/star-orange.svg" alt="" width={18} height={18} />
          <h2 id="ai-task-title" className="text-2xl font-semibold text-grey-800">
            {title}
          </h2>
        </div>

        {/* Tâches proposées par l'IA */}
        <div className="mt-10 flex flex-col gap-6 md:min-h-115">
          {tasks.map((task, index) => (
            <article
              key={index}
              className="rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-6.25 md:px-10"
            >
              {/* En modification : des champs à la place du texte */}
              {editingIndex === index ? (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    aria-label="Titre"
                    className="h-10 rounded border border-solid border-grey-200 bg-white px-3 text-lg font-semibold text-black"
                    value={task.title}
                    onChange={(e) => changeTask(index, e.target.value, task.description)}
                  />
                  <textarea
                    aria-label="Description"
                    rows={3}
                    className="resize-none rounded border border-solid border-grey-200 bg-white px-3 py-2 text-sm text-grey-600"
                    value={task.description}
                    onChange={(e) => changeTask(index, task.title, e.target.value)}
                  />
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-black">{task.title}</h3>
                  <p className="mt-1.75 text-sm text-grey-600">{task.description}</p>
                </div>
              )}

              <div className="mt-8 flex items-center gap-3.75 text-xs text-grey-600">
                <button
                  className="flex items-center gap-1 border-0 bg-transparent p-0 text-xs text-grey-600"
                  type="button"
                  aria-label={"Supprimer la tâche " + task.title}
                  onClick={() => removeTask(index)}
                >
                  <Image src="/icons/trash.svg" alt="" width={16} height={14} />
                  Supprimer
                </button>
                <span aria-hidden="true" className="text-grey-400">
                  |
                </span>
                {/* aria-pressed : le lecteur d'écran annonce si la modification est ouverte */}
                <button
                  className="flex items-center gap-1 border-0 bg-transparent p-0 text-xs text-grey-600"
                  type="button"
                  aria-label={"Modifier la tâche " + task.title}
                  aria-pressed={editingIndex === index}
                  onClick={() => toggleEdit(index)}
                >
                  <Image src="/icons/pencil.svg" alt="" width={14} height={14} />
                  Modifier
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
        {error && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Bouton d'ajout + ligne de séparation, seulement s'il y a des tâches */}
        {tasks.length > 0 && (
          <div className="mt-15 flex flex-col items-center">
            <button
              className={loading ? "h-12.5 rounded-[10px] border-0 bg-grey-200 px-6 text-base text-grey-400" : "h-12.5 rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"}
              type="button"
              disabled={loading}
              onClick={handleAdd}
            >
              + Ajouter les tâches
            </button>
            {/* Marges négatives : la ligne va d'un bord à l'autre de la fenêtre */}
            <hr className="-mx-6 mt-6 self-stretch border-0 border-t border-solid border-grey-200 md:-mx-18.25" />
          </div>
        )}

        <form
          className="mt-6 flex items-center gap-4 rounded-[80px] bg-grey-50 px-8 py-4.5"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            aria-label="Décrivez les tâches que vous souhaitez ajouter"
            placeholder="Décrivez les tâches que vous souhaitez ajouter..."
            className="flex-1 border-0 bg-transparent p-0 text-[10px] text-black placeholder:text-black"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          {/* aria-busy : indique au lecteur d'écran que l'IA travaille */}
          <button
            className={isDisabled ? "shrink-0 border-0 bg-transparent p-0 opacity-50" : "shrink-0 border-0 bg-transparent p-0"}
            type="submit"
            aria-label="Envoyer"
            aria-busy={loading}
            disabled={isDisabled}
          >
            <Image src="/icons/ai-send.svg" alt="" width={24} height={24} />
          </button>
        </form>
      </dialog>
    </>
  );
}
