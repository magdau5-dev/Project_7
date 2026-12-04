"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getInitials } from "../../utils";

export default function ProjectPage() {
  // L'id vient de l'adresse : /projects/12 → id = "12"
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProject() {
      const response = await fetch("/api/projects/" + id);
      const data = await response.json();
      if (response.ok) {
        setProject(data);
      } else {
        setError(data.message);
      }
    }
    loadProject();
  }, [id]);

  // Projet introuvable ou accès refusé
  if (error) {
    return (
      <main className="flex-1 px-6 py-19 lg:px-11">
        <p role="alert" className="text-red-700">
          {error}
        </p>
      </main>
    );
  }

  // Le projet n'est pas encore chargé
  if (!project) {
    return <main className="flex-1" />;
  }

  // L'équipe = le propriétaire + les membres
  const teamSize = project.members.length + 1;
  let teamText = teamSize + " personnes";
  if (teamSize === 1) {
    teamText = "1 personne";
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-19 lg:px-11">
      <div className="flex items-start gap-4">
        <Link className="shrink-0" href="/projects" aria-label="Retour aux projets">
          <Image src="/icons/back.svg" alt="" width={57} height={57} />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-grey-800">{project.name}</h1>
          <p className="mt-3.5 text-lg text-grey-600">{project.description}</p>
        </div>
      </div>

      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[10px] bg-grey-100 px-6 py-5 lg:mx-17 lg:px-12.5">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-grey-800">Contributeurs</h2>
          <p className="text-grey-700">{teamText}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.25">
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
          </div>

          {project.members.map((member) => (
            <div key={member.user.id} className="flex items-center gap-1">
              {/* Le nom est écrit juste à côté : on cache les initiales au lecteur d'écran */}
              <span
                aria-hidden="true"
                className="flex size-6.75 items-center justify-center rounded-full border border-solid border-white bg-grey-200 text-[10px] uppercase"
              >
                {getInitials(member.user)}
              </span>
              <span className="rounded-full bg-grey-200 px-4 py-1 text-sm text-grey-700">
                {member.user.name || member.user.email}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
