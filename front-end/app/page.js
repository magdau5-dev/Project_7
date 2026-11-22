import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Bienvenue sur Abricot</h1>
      <p>Gérez vos projets et vos tâches.</p>
      <Link href="/projects">Voir mes projets</Link>
      {" "}
      <Link href="/login">Se connecter</Link>
    </main>
  );
}