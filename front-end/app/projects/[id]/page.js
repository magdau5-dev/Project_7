"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getInitials,
  formatDate,
  formatDateTime,
  getStatusLabel,
  getStatusClasses,
  sortByPriority,
} from "../../utils";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import EditProjectModal from "./EditProjectModal";
import AiTaskModal from "./AiTaskModal";

// Initiales + nom dans une étiquette grise
function UserTag({ user }) {
  return (
    <div className="flex items-center gap-1">
      {/* Le nom est écrit juste à côté : on cache les initiales au lecteur d'écran */}
      <span
        aria-hidden="true"
        className="flex size-6.75 items-center justify-center rounded-full border border-solid border-white bg-grey-200 text-[10px] uppercase"
      >
        {getInitials(user)}
      </span>
      <span className="rounded-full bg-grey-200 px-4 py-1 text-sm text-grey-700">
        {user.name || user.email}
      </span>
    </div>
  );
}

function TaskItem({ task, people, user, onUpdated, onDeleted }) {
  // Les commentaires sont cachés au départ
  const [showComments, setShowComments] = useState(false);
  // Copie des commentaires : on peut y ajouter le nouveau sans recharger la page
  const [comments, setComments] = useState(task.comments);
  const [newComment, setNewComment] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch(
      "/api/projects/" + task.projectId + "/tasks/" + task.id + "/comments",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      },
    );
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Le nouveau commentaire s'affiche en dernier, et on vide le champ
    setComments([...comments, result]);
    setNewComment("");
  }

  return (
    <article className="flex flex-col gap-6 rounded-[10px] border border-solid border-grey-200 bg-white p-6 md:px-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">{task.title}</h3>
            <span className={getStatusClasses(task.status)}>{getStatusLabel(task.status)}</span>
          </div>
          <p className="mt-2 text-sm text-grey-600">{task.description}</p>
        </div>
        <EditTaskModal
          task={task}
          people={people}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      </div>

      <p className="flex items-center gap-1 text-xs">
        <span className="text-grey-600">Échéance :</span>
        <Image src="/icons/calendar.svg" alt="" width={15} height={17} />
        <span className="text-grey-800">{formatDate(task.dueDate)}</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs text-grey-600">Assigné à :</p>
        {task.assignees.map((assignee) => (
          <UserTag key={assignee.user.id} user={assignee.user} />
        ))}
      </div>

      {/* aria-expanded : le lecteur d'écran annonce si la liste est ouverte ou fermée */}
      <button
        className="flex items-center justify-between border-0 border-t border-solid border-grey-200 bg-transparent pt-6 text-sm text-grey-800"
        type="button"
        aria-expanded={showComments}
        onClick={() => setShowComments(!showComments)}
      >
        Commentaires ({comments.length})
        <Image
          className={showComments ? "rotate-180" : ""}
          src="/icons/chevron.svg"
          alt=""
          width={17}
          height={9}
        />
      </button>

      {showComments && (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3.5">
              {/* Le nom est écrit dans le commentaire : on cache les initiales au lecteur d'écran */}
              <span
                aria-hidden="true"
                className="flex size-6.75 shrink-0 items-center justify-center rounded-full border border-solid border-white bg-grey-200 text-[10px] uppercase"
              >
                {getInitials(comment.author)}
              </span>
              <div className="flex-1 rounded-[10px] bg-grey-100 px-3.5 py-4.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm">{comment.author.name || comment.author.email}</p>
                  <p className="text-[10px] text-grey-700">{formatDateTime(comment.createdAt)}</p>
                </div>
                <p className="mt-4.5 text-[10px]">{comment.content}</p>
              </div>
            </div>
          ))}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="flex items-start gap-3.5">
              {/* Initiales de la personne connectée : décoratives pour le lecteur d'écran */}
              <span
                aria-hidden="true"
                className="flex size-6.75 shrink-0 items-center justify-center rounded-full border border-solid border-white bg-orange-light text-[10px] uppercase"
              >
                {user && getInitials(user)}
              </span>
              <textarea
                aria-label="Ajouter un commentaire"
                placeholder="Ajouter un commentaire..."
                className="h-20.75 flex-1 resize-none rounded-[10px] border-0 bg-grey-50 px-3.5 py-4.5 text-[10px] placeholder:text-grey-700"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
            </div>
            <button
              className={newComment === "" ? "h-12.5 self-end rounded-[10px] border-0 bg-grey-200 px-18.5 text-grey-400" : "h-12.5 self-end rounded-[10px] border-0 bg-grey-800 px-18.5 text-white"}
              type="submit"
              disabled={newComment === ""}
            >
              Envoyer
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default function ProjectPage() {
  // L'id vient de l'adresse : /projects/12 → id = "12"
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  // Personne connectée
  const [user, setUser] = useState(null);
  // Statut choisi dans le filtre ("" = toutes les tâches)
  const [statusFilter, setStatusFilter] = useState("");
  // Texte tapé dans "Rechercher une tâche"
  const [search, setSearch] = useState("");
  // Affichage choisi : "list" (Liste) ou "calendar" (Calendrier)
  const [view, setView] = useState("list");
  const [error, setError] = useState("");
  // Permet d'ouvrir la fenêtre "Créer une tâche"
  const dialogRef = useRef(null);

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

    async function loadTasks() {
      const response = await fetch("/api/projects/" + id + "/tasks");
      const data = await response.json();
      if (response.ok) {
        // De la tâche la plus importante à la moins importante
        sortByPriority(data);
        setTasks(data);
      }
    }

    async function loadUser() {
      const response = await fetch("/api/profile");
      const data = await response.json();
      if (response.ok) {
        setUser(data);
      }
    }

    loadProject();
    loadTasks();
    loadUser();
  }, [id]);

  // La nouvelle tâche est ajoutée, puis la liste est triée à nouveau par priorité
  function addTask(task) {
    const newTasks = [...tasks, task];
    sortByPriority(newTasks);
    setTasks(newTasks);
  }

  // Ajoute d'un coup plusieurs tâches (celles créées avec l'IA)
  function addManyTasks(createdTasks) {
    const newTasks = [...tasks, ...createdTasks];
    sortByPriority(newTasks);
    setTasks(newTasks);
  }

  // Remplace l'ancienne version de la tâche par la tâche modifiée
  function updateTask(updatedTask) {
    const newTasks = tasks.map((item) => {
      if (item.id === updatedTask.id) {
        return updatedTask;
      }
      return item;
    });
    setTasks(newTasks);
  }

  // Le projet rechargé (nom, description, membres) remplace l'ancien
  function updateProject(updatedProject) {
    setProject(updatedProject);
  }

  // Enlève la tâche supprimée de la liste
  function deleteTask(taskId) {
    setTasks(tasks.filter((item) => item.id !== taskId));
  }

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

  // Les personnes du projet = le propriétaire + les membres
  const people = [project.owner];
  for (const member of project.members) {
    people.push(member.user);
  }

  // Vrai si la personne connectée est le propriétaire du projet
  let isOwner = false;
  if (user && user.id === project.owner.id) {
    isOwner = true;
  }

  // Tâches affichées : toutes, ou seulement celles du statut choisi
  let shownTasks = tasks;
  if (statusFilter !== "") {
    shownTasks = tasks.filter((task) => task.status === statusFilter);
  }

  // Recherche : on garde les tâches dont le titre contient le texte tapé
  // (toLowerCase : "api" trouve aussi "API")
  if (search !== "") {
    const text = search.toLowerCase();
    shownTasks = shownTasks.filter((task) => task.title.toLowerCase().includes(text));
  }

  // Vue "Calendrier" : les tâches rangées par mois d'échéance, du plus ancien au plus récent
  const byDate = [...shownTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const months = [];
  for (const task of byDate) {
    // Par exemple "février 2024", puis "Février 2024" (majuscule au début)
    const text = new Date(task.dueDate).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
    const monthName = text.charAt(0).toUpperCase() + text.slice(1);
    // On cherche si ce mois existe déjà, sinon on le crée
    let group = months.find((item) => item.name === monthName);
    if (!group) {
      group = { name: monthName, tasks: [] };
      months.push(group);
    }
    group.tasks.push(task);
  }

  const teamSize = people.length;
  let teamText = teamSize + " personnes";
  if (teamSize === 1) {
    teamText = "1 personne";
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-19 lg:px-11">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          <Link className="shrink-0" href="/projects" aria-label="Retour aux projets">
            <Image src="/icons/back.svg" alt="" width={57} height={57} />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-3.5">
              <h1 className="text-2xl font-semibold text-grey-800">{project.name}</h1>
              {/* Seul un administrateur du projet peut le modifier */}
              {project.userRole === "ADMIN" && (
                <EditProjectModal
                  project={project}
                  isOwner={isOwner}
                  onUpdated={updateProject}
                />
              )}
            </div>
            <p className="mt-3.5 text-lg text-grey-600">{project.description}</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-3 self-start md:mt-4.25 lg:mr-17">
          <button
            className="h-12.5 rounded-[10px] border-0 bg-grey-800 px-6 text-base text-white"
            type="button"
            onClick={() => dialogRef.current.showModal()}
          >
            Créer une tâche
          </button>
          <AiTaskModal project={project} onCreated={addManyTasks} />
        </div>
      </div>

      <CreateTaskModal
        dialogRef={dialogRef}
        projectId={id}
        people={people}
        onCreated={addTask}
      />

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
            <UserTag key={member.user.id} user={member.user} />
          ))}
        </div>
      </section>

      <section className="mt-8.5 rounded-[10px] border border-solid border-grey-200 bg-white px-4 py-10 lg:mx-17 lg:px-15">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-grey-800">Tâches</h2>
            <p className="mt-2 text-grey-600">Par ordre de priorité</p>
          </div>

          <div className="flex flex-wrap gap-4">
            {/* Choix de l'affichage, comme dans la maquette : Liste ou Calendrier */}
            <div className="flex items-center gap-2.5" role="group" aria-label="Choix de l'affichage">
              <button
                className={view === "list" ? "flex items-center gap-3.5 rounded-lg border-0 bg-orange-light px-3 py-3.5 text-sm text-orange-dark md:px-4" : "flex items-center gap-3.5 rounded-lg border-0 bg-white px-3 py-3.5 text-sm text-orange-dark md:px-4"}
                type="button"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <Image src="/icons/list.svg" alt="" width={16} height={16} />
                Liste
              </button>
              <button
                className={view === "calendar" ? "flex items-center gap-3.5 rounded-lg border-0 bg-orange-light px-3 py-3.5 text-sm text-orange-dark md:px-4" : "flex items-center gap-3.5 rounded-lg border-0 bg-white px-3 py-3.5 text-sm text-orange-dark md:px-4"}
                type="button"
                aria-pressed={view === "calendar"}
                onClick={() => setView("calendar")}
              >
                <Image src="/icons/kanban.svg" alt="" width={15} height={17} />
                Calendrier
              </button>
            </div>

            {/* select : liste déroulante du navigateur, utilisable au clavier */}
            <div className="relative">
              <select
                aria-label="Filtrer par statut"
                className="h-15.75 w-38 cursor-pointer appearance-none rounded-lg border border-solid border-grey-200 bg-white px-8 text-sm text-grey-600"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Statut</option>
                {["TODO", "IN_PROGRESS", "DONE"].map((item) => (
                  <option key={item} value={item}>
                    {getStatusLabel(item)}
                  </option>
                ))}
              </select>
              {/* La flèche est une image : on la place par-dessus la liste */}
              <Image
                className="pointer-events-none absolute top-1/2 right-8 -translate-y-1/2 rotate-180"
                src="/icons/chevron.svg"
                alt=""
                width={17}
                height={9}
              />
            </div>

            {/* La loupe est une image : on la place par-dessus le champ */}
            <div className="relative">
              <input
                type="search"
                aria-label="Rechercher une tâche"
                placeholder="Rechercher une tâche"
                className="h-15.75 w-70.75 rounded-lg border border-solid border-grey-200 bg-white pr-14 pl-8 text-sm placeholder:text-grey-600"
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
        </div>

        {view === "list" && (
          <div className="mt-10 flex flex-col gap-4 lg:px-10">
            {shownTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                people={people}
                user={user}
                onUpdated={updateTask}
                onDeleted={deleteTask}
              />
            ))}
          </div>
        )}

        {/* Calendrier : un titre par mois, puis les tâches de ce mois */}
        {view === "calendar" && (
          <div className="mt-10 flex flex-col gap-10 lg:px-10">
            {months.map((group) => (
              <div key={group.name}>
                <h3 className="text-lg font-semibold text-grey-800">{group.name}</h3>
                <div className="mt-4 flex flex-col gap-4">
                  {group.tasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      people={people}
                      user={user}
                      onUpdated={updateTask}
                      onDeleted={deleteTask}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
