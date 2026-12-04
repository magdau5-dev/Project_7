"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import CreateProjectModal from "./CreateProjectModal";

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
    <article className="flex flex-col gap-14 rounded-[10px] border border-solid border-grey-200 bg-white px-8.5 py-7.5">
      <div>
        <h2 className="text-lg font-semibold text-grey-800">
          <Link className="hover:underline" href={"/projects/" + project.id}>
            {project.name}
          </Link>
        </h2>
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
  // Permet d'ouvrir la fenêtre "Créer un projet"
  const dialogRef = useRef(null);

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

  // Le nouveau projet s'affiche en premier, avant les anciens
  function addProject(project) {
    setProjects([project, ...projects]);
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-19 lg:px-34">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-grey-800">Mes projets</h1>
          <p className="mt-3.5 text-lg">Gérez vos projets</p>
        </div>
        <button
          className="h-12.5 rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"
          type="button"
          onClick={() => dialogRef.current.showModal()}
        >
          + Créer un projet
        </button>
      </div>

      <CreateProjectModal dialogRef={dialogRef} onCreated={addProject} />

      {/* 1 carte par ligne sur mobile, 2 sur tablette, 3 sur grand écran */}
      <section className="mt-16 grid gap-x-3.5 gap-y-4.5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </section>
    </main>
  );
}