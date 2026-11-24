import { redirect } from "next/navigation";

// La page d'accueil "/" envoie directement vers la page de connexion
export default function Home() {
  redirect("/login");
}
