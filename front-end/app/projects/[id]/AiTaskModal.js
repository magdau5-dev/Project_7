"use client";

import { useRef, useState } from "react";
import Image from "next/image";

// Bouton "IA" + fenêtre où l'IA propose des tâches pour le projet
export default function AiTaskModal({ project }) {
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  // Texte tapé par l'utilisateur
  const [prompt, setPrompt] = useState("");
  // Tâches proposées par l'IA
  const [tasks, setTasks] = useState([]);
  // Vrai pendant que l'IA prépare sa réponse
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
    setPrompt("");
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
      <button
        className="flex h-12.5 items-center justify-center gap-2.5 rounded-[10px] border-0 bg-orange px-6 text-base text-white"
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
              <h3 className="text-lg font-semibold text-black">{task.title}</h3>
              <p className="mt-1.75 text-sm text-grey-600">{task.description}</p>
            </article>
          ))}
        </div>

        {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
        {error && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {error}
          </p>
        )}

        <form
          className="mt-14 flex items-center gap-4 rounded-[80px] bg-grey-50 px-8 py-4.5"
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
