export default function Dashboard() {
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
      <section className="mt-8 rounded border border-solid border-[#e5e5e5] bg-white p-6">
        <h2 className="font-bold">Mes tâches assignées</h2>
        <p className="mt-4 text-sm text-[#595959]">
          La liste des tâches sera disponible prochainement.
        </p>
      </section>
    </main>
  );
}
