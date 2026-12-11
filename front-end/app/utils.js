// Petites fonctions utilisées sur plusieurs pages

// "Alice Martin" → "AM"
export function getInitials(user) {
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

// Texte du champ de choix des collaborateurs, comme sur la maquette
export function getCollaboratorsText(count) {
  if (count === 0) {
    return "Choisir un ou plusieurs collaborateurs";
  }
  if (count === 1) {
    return "1 collaborateur";
  }
  return count + " collaborateurs";
}

// Transforme la date du backend en "9 mars"
export function formatDate(date) {
  if (!date) {
    return "";
  }
  return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

// Date et heure d'un commentaire : "23 mars, 11:20"
export function formatDateTime(date) {
  const time = new Date(date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return formatDate(date) + ", " + time;
}

// Traduit le statut du backend en français
export function getStatusLabel(status) {
  if (status === "TODO") {
    return "À faire";
  }
  if (status === "IN_PROGRESS") {
    return "En cours";
  }
  return "Terminée";
}

// Numéro de la priorité : 1 = la plus importante.
// Le backend trie la priorité par ordre alphabétique (HIGH avant LOW...), on trie donc nous-mêmes.
export function getPriorityNumber(priority) {
  if (priority === "URGENT") {
    return 1;
  }
  if (priority === "HIGH") {
    return 2;
  }
  if (priority === "MEDIUM") {
    return 3;
  }
  return 4;
}

// Trie les tâches de la plus importante à la moins importante.
// sort compare deux tâches : si le résultat est négatif, "a" passe avant "b".
export function sortByPriority(tasks) {
  return tasks.sort((a, b) => getPriorityNumber(a.priority) - getPriorityNumber(b.priority));
}

// Couleur de l'étiquette selon le statut
// whitespace-nowrap : "À faire" reste sur une seule ligne
export function getStatusClasses(status) {
  if (status === "TODO") {
    return "rounded-full bg-red-light px-3 py-1 text-sm whitespace-nowrap text-red-700";
  }
  if (status === "IN_PROGRESS") {
    return "rounded-full bg-yellow-light px-3 py-1 text-sm whitespace-nowrap text-yellow-800";
  }
  return "rounded-full bg-green-light px-3 py-1 text-sm whitespace-nowrap text-green-700";
}
