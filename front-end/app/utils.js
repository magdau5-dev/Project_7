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
