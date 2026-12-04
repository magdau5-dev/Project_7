"use client";

import { useEffect, useState } from "react";

export default function Projects() {
  const [projects, setProjects] = useState([]);

  // Au chargement de la page, on récupère les projets
  useEffect(() => {
    async function loadProjects() {
      const response = await fetch("/api/projects");
      const data = await response.json();
      if (response.ok) {
        setProjects(data);
      }
    }
    loadProjects();
  }, []);

  return (
    <main className="flex flex-1 flex-col bg-[#f7f8fa] px-6 py-10 text-[#171717] md:px-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mes projets</h1>
          <p className="mt-2 text-sm text-[#595959]">Gérez vos projets</p>
        </div>
        <button
          className="cursor-not-allowed rounded border-0 bg-[#1d1d1d] px-5 py-3 text-white"
          type="button"
          disabled
        >
          + Créer un projet
        </button>
      </div>

      <section className="mt-8 flex flex-wrap gap-6">
        {projects.map((project) => (
          <article
            key={project.id}
            className="w-full max-w-sm rounded border border-solid border-[#e5e5e5] bg-white p-6"
          >
            <h2 className="font-bold">{project.name}</h2>
            <p className="mt-2 text-sm text-[#595959]">{project.description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}