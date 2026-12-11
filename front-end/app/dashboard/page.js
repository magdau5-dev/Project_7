'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatDate, getStatusLabel, getStatusClasses, sortByPriority } from '../utils';
import CreateProjectModal from '../projects/CreateProjectModal';

function TaskCard({ task }) {
  return (
    <article className="rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-6.25 md:px-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-black">{task.title}</h3>
          <p className="mt-1.75 text-sm text-grey-600">{task.description}</p>
        </div>
        <span className={getStatusClasses(task.status)}>
          {getStatusLabel(task.status)}
        </span>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3.75 text-xs text-grey-600">
          <span className="flex items-center gap-2">
            <Image src="/icons/folder-grey.svg" alt="Projet" width={18} height={14} />
            {task.project.name}
          </span>
          <span className="text-grey-400" aria-hidden="true">|</span>
          <span className="flex items-center gap-2">
            <Image src="/icons/calendar.svg" alt="Échéance" width={15} height={17} />
            {formatDate(task.dueDate)}
          </span>
          <span className="text-grey-400" aria-hidden="true">|</span>
          <span className="flex items-center gap-2">
            <Image src="/icons/comment.svg" alt="Commentaires" width={15} height={15} />
            {task.comments.length}
          </span>
        </div>
        {/* aria-label : le lecteur d'écran sait de quelle tâche il s'agit */}
        <Link
          className="flex h-12.5 w-30.25 items-center justify-center rounded-[10px] bg-grey-800 text-base text-white"
          href={'/projects/' + task.projectId}
          aria-label={'Voir la tâche ' + task.title}
        >
          Voir
        </Link>
      </div>
    </article>
  );
}

// Carte d'un projet dans la vue "Projets"
function ProjectCard({ project }) {
  // "1 tâche assignée" ou "3 tâches assignées"
  let countText = project.taskCount + ' tâche assignée';
  if (project.taskCount > 1) {
    countText = project.taskCount + ' tâches assignées';
  }

  // Tâche la plus urgente, sauf si tout est terminé
  let urgentText = 'Plus urgente : ' + project.mostUrgentTask.title;
  if (project.mostUrgentTask.status === 'DONE') {
    urgentText = 'Toutes vos tâches sont terminées';
  }

  return (
    <article className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-6.25 md:px-10">
      <div>
        <h3 className="text-lg font-semibold text-black">{project.name}</h3>
        <p className="mt-1.75 text-sm text-grey-600">{countText}</p>
        <p className="mt-1.75 text-sm text-grey-600">{urgentText}</p>
      </div>
      <Link
        className="flex h-12.5 w-30.25 items-center justify-center rounded-[10px] bg-grey-800 text-base text-white"
        href={'/projects/' + project.id}
        aria-label={'Voir le projet ' + project.name}
      >
        Voir
      </Link>
    </article>
  );
}

// Mois de la liste déroulante du Kanban.
// value : le mois comme dans les dates de l'API ("2026-01-15" → "01")
const MONTHS = [
  { value: '01', label: 'Janvier' },
  { value: '02', label: 'Février' },
  { value: '03', label: 'Mars' },
  { value: '04', label: 'Avril' },
  { value: '05', label: 'Mai' },
  { value: '06', label: 'Juin' },
  { value: '07', label: 'Juillet' },
  { value: '08', label: 'Août' },
  { value: '09', label: 'Septembre' },
  { value: '10', label: 'Octobre' },
  { value: '11', label: 'Novembre' },
  { value: '12', label: 'Décembre' },
];

export default function Dashboard() {
  const [view, setView] = useState('list');
  const [tasks, setTasks] = useState([]);
  // Mois et année affichés dans le Kanban, par exemple "12" et "2026"
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  // Vrai quand le bouton "Toutes les tâches" est activé (le mois est alors ignoré)
  const [showAll, setShowAll] = useState(false);
  // Texte tapé dans "Rechercher une tâche"
  const [search, setSearch] = useState('');
  // Personne connectée (pour le "Bonjour")
  const [user, setUser] = useState(null);
  // Permet d'ouvrir la fenêtre "Créer un projet"
  const dialogRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    async function loadUser() {
      const response = await fetch('/api/profile');
      const data = await response.json();
      if (response.ok) {
        setUser(data);
      }
    }
    loadUser();
  }, []);

  // Au chargement de la page, on récupère les tâches assignées
  useEffect(() => {
    async function loadTasks() {
      const response = await fetch('/api/assigned-tasks');
      const data = await response.json();
      if (response.ok) {
        // De la tâche la plus importante à la moins importante
        sortByPriority(data);
        setTasks(data);
      }
    }
    loadTasks();
  }, []);

  // On garde seulement les tâches dont le titre contient le texte cherché
  let shownTasks = tasks;
  if (search !== '') {
    const text = search.toLowerCase();
    shownTasks = tasks.filter((task) => task.title.toLowerCase().includes(text));
  }

  // "Bonjour Alice Martin, voici..." quand on connaît le nom
  let greeting = 'Bonjour, voici un aperçu de vos projets et tâches';
  if (user && user.name) {
    greeting = 'Bonjour ' + user.name + ', voici un aperçu de vos projets et tâches';
  }

  // Projet créé : on va directement sur sa page
  function openProject(project) {
    router.push('/projects/' + project.id);
  }

  // Ouvre le Kanban, sur le mois actuel la première fois.
  // La date du jour est lue pendant le clic : Next.js ne l'accepte pas pendant l'affichage de la page.
  function showKanban() {
    if (year === '') {
      const today = new Date();
      setYear(String(today.getFullYear()));
      // getMonth() : janvier = 0, c'est donc aussi la place du mois dans MONTHS
      setMonth(MONTHS[today.getMonth()].value);
    }
    setView('kanban');
  }

  // Kanban : toutes les tâches (bouton "Toutes les tâches"), ou seulement celles du mois choisi.
  // dueDate ressemble à "2026-12-15T00:00:00.000Z" : les 7 premiers caractères donnent "2026-12".
  let monthTasks = tasks;
  if (!showAll) {
    monthTasks = tasks.filter(
      (task) => task.dueDate && task.dueDate.slice(0, 7) === year + '-' + month,
    );
  }

  // Années de la liste déroulante : l'année choisie et celles des échéances des tâches
  const years = [];
  if (year !== '') {
    years.push(year);
  }
  for (const task of tasks) {
    if (task.dueDate) {
      const taskYear = task.dueDate.slice(0, 4);
      if (!years.includes(taskYear)) {
        years.push(taskYear);
      }
    }
  }
  years.sort();

  // Les trois colonnes du Kanban
  const todoTasks = monthTasks.filter((task) => task.status === 'TODO');
  const inProgressTasks = monthTasks.filter((task) => task.status === 'IN_PROGRESS');
  const doneTasks = monthTasks.filter((task) => task.status === 'DONE');

  // Vue "Projets" : les projets où l'utilisateur a des tâches assignées (tous les mois).
  // On parcourt d'abord les tâches pas terminées (déjà triées par priorité), puis les terminées :
  // le premier projet trouvé est donc le plus urgent.
  const unfinishedTasks = tasks.filter((task) => task.status !== 'DONE');
  const finishedTasks = tasks.filter((task) => task.status === 'DONE');
  const myProjects = [];
  for (const task of unfinishedTasks.concat(finishedTasks)) {
    const project = myProjects.find((item) => item.id === task.projectId);
    if (project) {
      // Projet déjà dans la liste : une tâche de plus
      project.taskCount = project.taskCount + 1;
    } else {
      myProjects.push({
        id: task.projectId,
        name: task.project.name,
        taskCount: 1,
        mostUrgentTask: task,
      });
    }
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-14 lg:px-25 lg:py-22">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-grey-800">Tableau de bord</h1>
          <p className="mt-3.5 text-lg text-black">{greeting}</p>
        </div>
        <button
          className="h-12.5 rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"
          type="button"
          onClick={() => dialogRef.current.showModal()}
        >
          + Créer un projet
        </button>
      </div>

      <CreateProjectModal dialogRef={dialogRef} onCreated={openProject} />

      <div className="mt-15 flex flex-wrap gap-2.5" role="group" aria-label="Choix de l'affichage">
        <button
          className={view === 'list' ? 'flex items-center gap-3.5 rounded-lg border-0 bg-orange-light px-3 py-3.5 text-sm text-orange-dark md:px-4' : 'flex items-center gap-3.5 rounded-lg border-0 bg-white px-3 py-3.5 text-sm text-orange-dark md:px-4'}
          type="button"
          aria-pressed={view === 'list'}
          onClick={() => setView('list')}
        >
          <Image src="/icons/list.svg" alt="" width={16} height={16} />
          Liste
        </button>
        <button
          className={view === 'kanban' ? 'flex items-center gap-3.5 rounded-lg border-0 bg-orange-light px-3 py-3.5 text-sm text-orange-dark md:px-4' : 'flex items-center gap-3.5 rounded-lg border-0 bg-white px-3 py-3.5 text-sm text-orange-dark md:px-4'}
          type="button"
          aria-pressed={view === 'kanban'}
          onClick={showKanban}
        >
          <Image src="/icons/kanban.svg" alt="" width={15} height={17} />
          Kanban
        </button>
        <button
          className={view === 'projects' ? 'flex items-center gap-3.5 rounded-lg border-0 bg-orange-light px-3 py-3.5 text-sm text-orange-dark md:px-4' : 'flex items-center gap-3.5 rounded-lg border-0 bg-white px-3 py-3.5 text-sm text-orange-dark md:px-4'}
          type="button"
          aria-pressed={view === 'projects'}
          onClick={() => setView('projects')}
        >
          <Image src="/icons/folder.svg" alt="" width={18} height={14} />
          Projets
        </button>
      </div>

      {view === 'list' && (
        <section className="mt-7.5 rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-10 md:px-14.75">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-grey-800">Mes tâches assignées</h2>
              <p className="mt-2 text-grey-600">Par ordre de priorité</p>
            </div>

            {/* La loupe est une image : on la place par-dessus le champ */}
            <div className="relative w-full sm:w-89.25">
              <input
                type="search"
                aria-label="Rechercher une tâche"
                placeholder="Rechercher une tâche"
                className="h-15.75 w-full rounded-lg border border-solid border-grey-200 bg-white pr-14 pl-8 text-sm placeholder:text-grey-600"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Image
                className="pointer-events-none absolute top-1/2 right-8 -translate-y-1/2"
                src="/icons/search.svg"
                alt=""
                width={14}
                height={14}
              />
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4">
            {shownTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </section>
      )}

      {view === 'kanban' && (
        <>
          {/* Deux listes déroulantes (le mois, puis l'année) et le bouton "Toutes les tâches".
              Choisir un mois ou une année revient à l'affichage par mois. */}
          <div className="mt-7.5 flex flex-wrap items-center gap-4">
            {/* Chaque texte reste à côté de sa liste, même sur un petit écran */}
            <div className="flex items-center gap-4">
              <label className="text-sm text-grey-800" htmlFor="kanban-month">
                Mois
              </label>
              <select
                id="kanban-month"
                className="h-13.25 cursor-pointer rounded-lg border border-solid border-grey-200 bg-white px-4 text-sm text-grey-800"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setShowAll(false);
                }}
              >
                {MONTHS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm text-grey-800" htmlFor="kanban-year">
                Année
              </label>
              <select
                id="kanban-year"
                className="h-13.25 cursor-pointer rounded-lg border border-solid border-grey-200 bg-white px-4 text-sm text-grey-800"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setShowAll(false);
                }}
              >
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            {/* aria-pressed : le lecteur d'écran sait si le bouton est activé */}
            <button
              className={showAll ? 'h-13.25 rounded-lg border border-solid border-orange-light bg-orange-light px-4 text-sm text-orange-dark' : 'h-13.25 rounded-lg border border-solid border-grey-200 bg-white px-4 text-sm text-orange-dark'}
              type="button"
              aria-pressed={showAll}
              onClick={() => setShowAll(!showAll)}
            >
              Toutes les tâches
            </button>
          </div>

          <div className="mt-7.5 grid gap-5.5 xl:grid-cols-3">
            <section className="rounded-[10px] border border-solid border-red-light bg-white px-6 py-10">
              {/* Le nombre de tâches est affiché à côté du titre */}
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-grey-800">À faire</h2>
                <span className="rounded-full bg-grey-200 px-4 py-1 text-sm text-grey-700">
                  {todoTasks.length}
                </span>
              </div>
              <div className="mt-10 flex flex-col gap-4">
                {todoTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </section>
            <section className="rounded-[10px] border border-solid border-red-light bg-white px-6 py-10">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-grey-800">En cours</h2>
                <span className="rounded-full bg-grey-200 px-4 py-1 text-sm text-grey-700">
                  {inProgressTasks.length}
                </span>
              </div>
              <div className="mt-10 flex flex-col gap-4">
                {inProgressTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </section>
            <section className="rounded-[10px] border border-solid border-red-light bg-white px-6 py-10">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-grey-800">Terminées</h2>
                <span className="rounded-full bg-grey-200 px-4 py-1 text-sm text-grey-700">
                  {doneTasks.length}
                </span>
              </div>
              <div className="mt-10 flex flex-col gap-4">
                {doneTasks.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {view === 'projects' && (
        <section className="mt-7.5 rounded-[10px] border border-solid border-grey-200 bg-white px-6 py-10 md:px-14.75">
          <h2 className="text-lg font-semibold text-grey-800">Mes projets</h2>
          <p className="mt-2 text-grey-600">Projets où vous avez des tâches, par ordre de priorité</p>

          <div className="mt-10 flex flex-col gap-4">
            {myProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
