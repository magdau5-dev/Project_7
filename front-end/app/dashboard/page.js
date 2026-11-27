'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// Transforme la date du backend en "9 mars"
function formatDate(date) {
  if (!date) {
    return '';
  }
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

// Traduit le statut du backend en français
function getStatusLabel(status) {
  if (status === 'TODO') {
    return 'À faire';
  }
  if (status === 'IN_PROGRESS') {
    return 'En cours';
  }
  return 'Terminée';
}

// Couleur de l'étiquette selon le statut
function getStatusClasses(status) {
  if (status === 'TODO') {
    return 'rounded-full bg-red-light px-3 py-1 text-sm text-red-700';
  }
  if (status === 'IN_PROGRESS') {
    return 'rounded-full bg-yellow-light px-3 py-1 text-sm text-yellow-800';
  }
  return 'rounded-full bg-green-light px-3 py-1 text-sm text-green-700';
}

function TaskCard({ task }) {
  return (
    <article className="mt-4 rounded border border-solid border-[#e5e5e5] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold">{task.title}</h3>
          <p className="mt-1 text-sm text-[#595959]">{task.description}</p>
        </div>
        <span className={getStatusClasses(task.status)}>
          {getStatusLabel(task.status)}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-grey-600">
          <span className="flex items-center gap-2">
            <Image src="/icons/folder-grey.svg" alt="Projet" width={18} height={14} />
            {task.project.name}
          </span>
          <span aria-hidden="true">|</span>
          <span className="flex items-center gap-2">
            <Image src="/icons/calendar.svg" alt="Échéance" width={15} height={17} />
            {formatDate(task.dueDate)}
          </span>
          <span aria-hidden="true">|</span>
          <span className="flex items-center gap-2">
            <Image src="/icons/comment.svg" alt="Commentaires" width={15} height={15} />
            {task.comments.length}
          </span>
        </div>
        <button
          className="cursor-not-allowed rounded border-0 bg-[#1d1d1d] px-4 py-2 text-sm text-white"
          type="button"
          disabled
        >
          Voir
        </button>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const [view, setView] = useState('list');
  const [tasks, setTasks] = useState([]);

  // Au chargement de la page, on récupère les tâches assignées
  useEffect(() => {
    async function loadTasks() {
      const response = await fetch('/api/assigned-tasks');
      const data = await response.json();
      if (response.ok) {
        setTasks(data);
      }
    }
    loadTasks();
  }, []);

  return (
    <main className="flex flex-1 flex-col bg-[#f7f8fa] px-6 py-10 text-[#171717] md:px-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tableau de bord</h1>
          <p className="mt-2 text-sm text-[#595959]">
            Voici un aperçu de vos projets et tâches.
          </p>
        </div>
        <button
          className="cursor-not-allowed rounded border-0 bg-[#1d1d1d] px-5 py-3 text-white"
          type="button"
          disabled
        >
          + Créer un projet
        </button>
      </div>

      <div className="mt-8 flex gap-2" role="group" aria-label="Affichage des tâches">
        <button
          className={view === 'list' ? 'rounded border-0 bg-[#ffeadb] px-4 py-2 text-sm text-orange-dark' : 'rounded border-0 bg-white px-4 py-2 text-sm text-[#595959]'}
          type="button"
          aria-pressed={view === 'list'}
          onClick={() => setView('list')}
        >
          Liste
        </button>
        <button
          className={view === 'kanban' ? 'rounded border-0 bg-[#ffeadb] px-4 py-2 text-sm text-orange-dark' : 'rounded border-0 bg-white px-4 py-2 text-sm text-[#595959]'}
          type="button"
          aria-pressed={view === 'kanban'}
          onClick={() => setView('kanban')}
        >
          Kanban
        </button>
      </div>

      {view === 'list' ? (
        <section className="mt-4 rounded border border-solid border-[#e5e5e5] bg-white p-6">
          <h2 className="font-bold">Mes tâches assignées</h2>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </section>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">À faire</h2>
            {tasks.filter((task) => task.status === 'TODO').map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </section>
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">En cours</h2>
            {tasks.filter((task) => task.status === 'IN_PROGRESS').map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </section>
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">Terminées</h2>
            {tasks.filter((task) => task.status === 'DONE').map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </section>
        </div>
      )}
    </main>
  );
}
