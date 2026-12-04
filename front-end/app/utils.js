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

// Transforme la date du backend en "9 mars"
export function formatDate(date) {
  if (!date) {
    return "";
  }
  return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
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

// Couleur de l'étiquette selon le statut
export function getStatusClasses(status) {
  if (status === "TODO") {
    return "rounded-full bg-red-light px-3 py-1 text-sm text-red-700";
  }
  if (status === "IN_PROGRESS") {
    return "rounded-full bg-yellow-light px-3 py-1 text-sm text-yellow-800";
  }
  return "rounded-full bg-green-light px-3 py-1 text-sm text-green-700";
}
