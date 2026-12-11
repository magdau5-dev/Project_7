# Abricot - Front-end

Application de gestion de projets et de tâches (projet OpenClassrooms).
Elle est réalisée avec **Next.js** (App Router), **React** et **Tailwind CSS**, d'après la maquette Figma.

## Prérequis

- Node.js 20 ou plus
- Le back-end du dossier `back-end` doit être démarré sur `http://localhost:8000`

## Installation et démarrage

1. Démarrer le back-end (voir `back-end/README.md`) :

```bash
cd back-end
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

2. Dans un autre terminal, démarrer le front-end :

```bash
cd front-end
npm install
npm run dev
```

3. Ouvrir [http://localhost:3000](http://localhost:3000)

## Compte de test

Après le seed, on peut se connecter avec :

- Email : `alice@example.com`
- Mot de passe : `P@ssword123`

Les autres utilisateurs (bob, caroline, david...) ont le même mot de passe.

## Fonctionnalités

- **Connexion / inscription / déconnexion** : le token est gardé dans un cookie `httpOnly`. Les pages privées sont protégées par `proxy.js`.
- **Tableau de bord** : les tâches assignées en vue Liste ou Kanban, la recherche d'une tâche et la création d'un projet.
- **Projets** : la liste des projets avec leur progression et leur équipe, et la création d'un projet avec ses contributeurs.
- **Page d'un projet** :
  - la liste des tâches, avec un filtre par statut et une recherche
  - la création, la modification et la suppression des tâches
  - les commentaires
  - la modification du projet et de ses contributeurs (propriétaire et admin)
  - la suppression du projet (propriétaire seulement)
- **Mon compte** : la modification du nom, de l'email et du mot de passe.

## Organisation du code

```
app/
  api/         Routes Next.js : elles lisent le cookie et appellent le back-end
  dashboard/   Tableau de bord
  projects/    Liste des projets et page d'un projet ([id])
  account/     Mon compte
  login/       Connexion
  register/    Inscription
  Header.js    En-tête et menu
  Footer.js    Pied de page
  utils.js     Petites fonctions partagées (dates, statuts, initiales...)
  globals.css  Couleurs de la maquette (@theme Tailwind)
proxy.js       Redirige vers /login si on n'est pas connecté
```

## Accessibilité

Le site vise le niveau WCAG 2.1 AA. Pour cela :

- les labels sont liés aux champs, et les boutons qui n'ont qu'une icône ont un `aria-label`
- les fenêtres utilisent `<dialog>` : le focus y reste et la touche Échap les ferme
- les erreurs sont lues par le lecteur d'écran (`role="alert"`)
- les couleurs du texte ont été foncées quand il le fallait pour un contraste suffisant
- tout se fait au clavier (`<select>`, `<details>`, boutons `aria-pressed`)

## Commandes

| Commande        | Rôle                               |
| --------------- | ---------------------------------- |
| `npm run dev`   | Serveur de développement           |
| `npm run build` | Version de production              |
| `npm start`     | Lance la version de production     |
| `npm run lint`  | Vérifie le code avec ESLint        |
