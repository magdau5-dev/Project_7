import Link from "next/link";

// Titre de l'onglet du navigateur
export const metadata = {
  title: "Page introuvable - Abricot",
};

// Page affichée quand l'adresse n'existe pas (erreur 404)
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-19 text-center">
      <p className="text-6xl font-semibold text-orange-dark">404</p>
      <h1 className="mt-6 text-2xl font-semibold text-grey-800">Page introuvable</h1>
      <p className="mt-3.5 text-lg text-grey-600">
        Cette page n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        className="mt-10 flex h-12.5 items-center rounded-[10px] bg-grey-800 px-6 text-base text-white"
        href="/dashboard"
      >
        Retour au tableau de bord
      </Link>
    </main>
  );
}
