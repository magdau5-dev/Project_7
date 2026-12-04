"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getCollaboratorsText } from "../../utils";

// Lien "Modifier" à côté du nom du projet + fenêtre "Modifier un projet"
export default function EditProjectModal({ project, isOwner, onUpdated }) {
  const router = useRouter();
  // Permet d'ouvrir et de fermer la fenêtre
  const dialogRef = useRef(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  // Emails des contributeurs cochés
  const [contributors, setContributors] = useState([]);
  // Texte tapé dans la recherche et utilisateurs trouvés
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);

  // Le bouton reste gris tant qu'un champ obligatoire est vide
  const isFormEmpty = name === "" || description === "";

  // Vrai si la personne est déjà membre du projet
  function isMember(email) {
    for (const member of project.members) {
      if (member.user.email === email) {
        return true;
      }
    }
    return false;
  }

  // Dans les résultats de la recherche, on cache le propriétaire
  // et les membres (ils sont déjà dans la liste)
  const newUsers = users.filter((user) => user.id !== project.owner.id && !isMember(user.email));

  // On remplit les champs avec le projet actuel, puis on ouvre la fenêtre
  function openModal() {
    setName(project.name);
    setDescription(project.description || "");

    // On coche les membres actuels du projet
    const emails = [];
    for (const member of project.members) {
      emails.push(member.user.email);
    }
    setContributors(emails);

    setSearch("");
    setUsers([]);
    setError("");
    dialogRef.current.showModal();
  }

  async function handleSearch(event) {
    const text = event.target.value;
    setSearch(text);

    // Le backend cherche à partir de 2 lettres
    if (text.length < 2) {
      setUsers([]);
      return;
    }

    const response = await fetch("/api/users/search?query=" + encodeURIComponent(text));
    const data = await response.json();
    if (response.ok) {
      setUsers(data);
    }
  }

  // Coche ou décoche un contributeur
  function toggleContributor(email) {
    if (contributors.includes(email)) {
      setContributors(contributors.filter((item) => item !== email));
    } else {
      setContributors([...contributors, email]);
    }
  }

  async function handleSubmit(event) {
    // Empêche le rechargement de la page
    event.preventDefault();
    setError("");

    const response = await fetch("/api/projects/" + project.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Personnes cochées qui ne sont pas encore membres : on les ajoute
    for (const email of contributors) {
      if (!isMember(email)) {
        const addResponse = await fetch("/api/projects/" + project.id + "/contributors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!addResponse.ok) {
          const addResult = await addResponse.json();
          setError(addResult.message);
          return;
        }
      }
    }

    // Membres décochés : on les retire du projet
    for (const member of project.members) {
      if (!contributors.includes(member.user.email)) {
        const removeResponse = await fetch(
          "/api/projects/" + project.id + "/contributors/" + member.user.id,
          { method: "DELETE" },
        );
        if (!removeResponse.ok) {
          const removeResult = await removeResponse.json();
          setError(removeResult.message);
          return;
        }
      }
    }

    // On recharge le projet pour avoir le nom, la description et les membres à jour
    const projectResponse = await fetch("/api/projects/" + project.id);
    const updatedProject = await projectResponse.json();

    // Projet modifié : on met à jour la page et on ferme
    onUpdated(updatedProject);
    dialogRef.current.close();
  }

  async function handleDelete() {
    // Le navigateur demande de confirmer : OK = true, Annuler = false
    const confirmed = window.confirm("Supprimer ce projet ?");
    if (!confirmed) {
      return;
    }
    setError("");

    const response = await fetch("/api/projects/" + project.id, {
      method: "DELETE",
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.message);
      return;
    }

    // Le projet n'existe plus : on retourne à la liste des projets
    dialogRef.current.close();
    router.push("/projects");
  }

  return (
    <>
      {/* Texte en orange-dark : l'orange de la maquette n'est pas assez contrasté */}
      <button
        className="border-0 bg-transparent p-0 text-sm text-orange-dark underline"
        type="button"
        onClick={openModal}
      >
        Modifier
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="edit-project-title"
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

        <h2 id="edit-project-title" className="text-2xl font-semibold text-grey-800">
          Modifier un projet
        </h2>

        <form className="mt-10 flex flex-col" onSubmit={handleSubmit}>
          {/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
          {error && (
            <p role="alert" className="mb-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <label className="mb-2 text-sm" htmlFor="edit-project-name">
            Titre*
          </label>
          <input
            id="edit-project-name"
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="mb-2 text-sm" htmlFor="edit-project-description">
            Description*
          </label>
          <input
            id="edit-project-description"
            type="text"
            required
            className="mb-6 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* fieldset + legend : regroupe les cases à cocher sous le titre "Contributeurs" */}
          <fieldset className="mb-6 border-0">
            <legend className="mb-2 text-sm">Contributeurs</legend>
            {/* details + summary : la liste s'ouvre et se ferme au clic */}
            <details className="rounded border border-solid border-grey-200 bg-white">
              <summary className="flex h-13.25 cursor-pointer items-center justify-between px-4 text-xs text-grey-600">
                {getCollaboratorsText(contributors.length)}
                <Image className="rotate-180" src="/icons/chevron.svg" alt="" width={17} height={9} />
              </summary>
              <div className="px-4 pb-4">
                <input
                  type="search"
                  aria-label="Rechercher un collaborateur"
                  className="h-10 w-full rounded border border-solid border-grey-200 bg-white px-3 text-sm"
                  value={search}
                  onChange={handleSearch}
                />
                {/* D'abord les membres actuels, puis les personnes trouvées */}
                {project.members.map((member) => (
                  <label key={member.user.id} className="mt-3 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="accent-orange"
                      checked={contributors.includes(member.user.email)}
                      onChange={() => toggleContributor(member.user.email)}
                    />
                    {member.user.name || member.user.email}
                  </label>
                ))}
                {newUsers.map((user) => (
                  <label key={user.id} className="mt-3 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="accent-orange"
                      checked={contributors.includes(user.email)}
                      onChange={() => toggleContributor(user.email)}
                    />
                    {user.name || user.email}
                  </label>
                ))}
              </div>
            </details>
          </fieldset>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              className={isFormEmpty ? "h-12.5 rounded-[10px] border-0 bg-grey-200 px-18.5 text-base text-grey-400" : "h-12.5 rounded-[10px] border-0 bg-grey-800 px-18.5 text-base text-white"}
              type="submit"
              disabled={isFormEmpty}
            >
              Enregistrer
            </button>
            {/* Seul le propriétaire peut supprimer le projet (un admin ne peut pas) */}
            {isOwner && (
              <button
                className="h-12.5 rounded-[10px] border border-solid border-orange bg-white px-18.5 text-base text-orange-dark"
                type="button"
                onClick={handleDelete}
              >
                Supprimer
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
