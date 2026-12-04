"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// "Alice Martin" → "AM"
function getInitials(user) {
  // Pas de nom : première lettre de l'email
  if (!user.name) {
    return user.email.charAt(0);
  }
  const words = user.name.split(" ");
  const firstName = words[0];
  const lastName = words[1];
  if (!lastName) {
    return firstName.charAt(0);
  }
  return firstName.charAt(0) + lastName.charAt(0);
}

function ProjectCard({ project }) {
  const [tasks, setTasks] = useState([]);

  // On récupère les tâches du projet pour calculer la progression
  useEffect(() => {
    async function loadTasks() {
      const response = await fetch("/api/projects/" + project.id + "/tasks");
      const data = await response.json();
      if (response.ok) {
        setTasks(data);
      }
    }
    loadTasks();
  }, [project.id]);

  const doneTasks = tasks.filter((task) => task.status === "DONE").length;

  // Pas de division par 0 si le projet n'a pas encore de tâches
  let progress = 0;
  if (tasks.length > 0) {
    progress = Math.round((doneTasks / tasks.length) * 100);
  }

  return (
    <article className="flex w-full max-w-95 flex-col gap-14 rounded-[10px] border border-solid border-grey-200 bg-white px-8.5 py-7.5">
      <div>
        <h2 className="text-lg font-semibold text-grey-800">{project.name}</h2>
        <p className="mt-2 text-sm text-grey-600">{project.description}</p>
      </div>

      <div>
        <div className="flex justify-between text-xs">
          <label className="text-grey-600" htmlFor={"progress-" + project.id}>
            Progression
          </label>
          <span className="text-grey-800">{progress}%</span>
        </div>
        <progress
          id={"progress-" + project.id}
          className="mt-4 h-1.75 w-full accent-orange"
          value={progress}
          max="100"
        />
        <p className="mt-2 text-[10px] text-grey-600">
          {doneTasks}/{tasks.length} tâches terminées
        </p>
      </div>

      {/* L'équipe = le propriétaire + les membres */}
      <div>
        <p className="flex items-center gap-2 text-[10px] text-grey-600">
          <Image src="/icons/team.svg" alt="" width={12} height={11} />
          Équipe ({project.members.length + 1})
        </p>
        <div className="mt-4 flex items-center gap-1">
          {/* role='img' + aria-label : le lecteur d'écran lit le nom au lieu des initiales */}
          <span
            role="img"
            aria-label={project.owner.name || project.owner.email}
            className="flex size-6.75 items-center justify-center rounded-full bg-orange-light text-[10px] uppercase"
          >
            {getInitials(project.owner)}
          </span>
          <span className="rounded-full bg-orange-light px-4 py-1 text-sm text-orange-dark">
            Propriétaire
          </span>
          <div className="flex -space-x-2">
            {project.members.map((member) => (
              <span
                key={member.user.id}
                role="img"
                aria-label={member.user.name || member.user.email}
                className="flex size-6.75 items-center justify-center rounded-full border border-solid border-white bg-grey-200 text-[10px] uppercase"
              >
                {getInitials(member.user)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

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
          <ProjectCard key={project.id} project={project} />
        ))}
      </section>
    </main>
  );
}