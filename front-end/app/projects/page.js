export default function Projects() {
  return (
    <main className="flex flex-1 flex-col bg-[#f7f8fa] px-6 py-10 text-[#171717] md:px-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mes projets</h1>
          <p className="mt-2 text-sm text-[#595959]">Gérez vos projets</p>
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
      <section className="mt-8">
        <p className="mb-4 text-sm text-[#595959]">
          Aperçu : les projets ne sont pas encore connectés.
        </p>
        <article className="w-full max-w-sm rounded border border-solid border-[#e5e5e5] bg-white p-6">
          <h2 className="font-bold">Exemple de projet</h2>
          <p className="mt-2 text-sm text-[#595959]">
            Une courte description du projet.
          </p>

          <div className="mt-8 flex justify-between text-sm">
            <label htmlFor="example-progress">Progression</label>
            <span>40 %</span>
          </div>
          <progress
            id="example-progress"
            className="mt-2 h-2 w-full accent-[#c65300]"
            value="40"
            max="100"
          />
          <p className="mt-2 text-sm text-[#595959]">
            2 tâches terminées sur 5
          </p>
        </article>
      </section>
    </main>
  );
}