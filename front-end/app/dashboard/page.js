'use client';

import { useState } from 'react';

function TaskCard() {
  return (
    <article className="mt-4 rounded border border-solid border-[#e5e5e5] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold">Nom de la tâche</h3>
          <p className="mt-1 text-sm text-[#595959]">Description de la tâche</p>
        </div>
        <span className="rounded bg-[#ffebee] px-2 py-1 text-sm text-[#a61b2b]">
          À faire
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#595959]">Nom du projet</p>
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

      <p className="mt-4 text-sm text-[#595959]">
        La création de projets sera disponible prochainement.
      </p>

      <div className="mt-8 flex gap-2" role="group" aria-label="Affichage des tâches">
        <button
          className={view === 'list' ? 'rounded border-0 bg-[#ffeadb] px-4 py-2 text-sm text-[#b94a00]' : 'rounded border-0 bg-white px-4 py-2 text-sm text-[#595959]'}
          type="button"
          aria-pressed={view === 'list'}
          onClick={() => setView('list')}
        >
          Liste
        </button>
        <button
          className={view === 'kanban' ? 'rounded border-0 bg-[#ffeadb] px-4 py-2 text-sm text-[#b94a00]' : 'rounded border-0 bg-white px-4 py-2 text-sm text-[#595959]'}
          type="button"
          aria-pressed={view === 'kanban'}
          onClick={() => setView('kanban')}
        >
          Kanban
        </button>
      </div>

      <p className="mt-4 text-sm text-[#595959]">
        Aperçu d&apos;une tâche : les données ne sont pas encore connectées.
      </p>
      {view === 'list' ? (
        <section className="mt-4 rounded border border-solid border-[#e5e5e5] bg-white p-6">
          <h2 className="font-bold">Mes tâches assignées</h2>
          <TaskCard />
        </section>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">À faire</h2>
            <TaskCard />
          </section>
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">En cours</h2>
          </section>
          <section className="rounded border border-solid border-[#e5e5e5] bg-white p-6">
            <h2 className="font-bold">Terminées</h2>
          </section>
        </div>
      )}
    </main>
  );
}
