"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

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
    </main>
  );
}
