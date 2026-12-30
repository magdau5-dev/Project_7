import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Modèle gratuit de Google AI Studio
const GEMINI_URL =
	'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent';

// Reçoit la demande de l'utilisateur et renvoie une liste de tâches proposées par l'IA.
// La clé de l'API reste ici, côté serveur : le navigateur ne la voit jamais.
export async function POST(request) {
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	// Le backend vérifie que le JWT est valide et que l'utilisateur existe.
	let profileResponse;
	try {
		profileResponse = await fetch(`${API_URL}/auth/profile`, {
			headers: { Authorization: `Bearer ${token.value}` },
			cache: 'no-store',
		});
	} catch {
		return Response.json(
			{ message: 'Le serveur ne répond pas. Réessayez plus tard.' },
			{ status: 503 },
		);
	}

	if (profileResponse.status === 401) {
		return Response.json({ message: 'Session invalide ou expirée. Reconnectez-vous.' }, { status: 401 });
	}
	if (!profileResponse.ok) {
		return Response.json(
			{ message: "Impossible de vérifier l'authentification. Réessayez plus tard." },
			{ status: 502 },
		);
	}

	const { prompt, projectName, projectDescription } = await request.json();

	if (!prompt) {
		return Response.json(
			{ message: 'Décrivez les tâches que vous souhaitez ajouter.' },
			{ status: 400 },
		);
	}

	// La clé est dans le fichier .env.local
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) {
		return Response.json({ message: "La clé de l'API IA est manquante." }, { status: 500 });
	}

	// Ce qu'on demande à l'IA, avec le contexte du projet
	const instructions =
		'Tu aides à organiser un projet. ' +
		`Projet : ${projectName}. Description : ${projectDescription}. ` +
		`Propose entre 3 et 6 tâches concrètes, en français, pour cette demande : ${prompt}. ` +
		"Pour chaque tâche, donne un titre court et une description d'une phrase.";

	let response;
	try {
		response = await fetch(GEMINI_URL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-goog-api-key': apiKey,
			},
			body: JSON.stringify({
				contents: [{ parts: [{ text: instructions }] }],
				// On impose la forme de la réponse : une liste de { title, description }
				generationConfig: {
					responseMimeType: 'application/json',
					responseSchema: {
						type: 'ARRAY',
						items: {
							type: 'OBJECT',
							properties: {
								title: { type: 'STRING' },
								description: { type: 'STRING' },
							},
							required: ['title', 'description'],
						},
					},
				},
			}),
		});
	} catch {
		// Le service d'IA ne répond pas
		return Response.json(
			{ message: "Le service d'IA ne répond pas. Réessayez plus tard." },
			{ status: 503 },
		);
	}

	if (!response.ok) {
		// 429 : trop de demandes pour la version gratuite
		let message = "L'IA n'a pas pu proposer de tâches. Réessayez.";
		if (response.status === 429) {
			message = "Trop de demandes à l'IA. Réessayez dans une minute.";
		}
		return Response.json({ message: message }, { status: 502 });
	}

	const result = await response.json();

	// Le texte de la réponse est du JSON : on le transforme en tableau
	let tasks;
	try {
		tasks = JSON.parse(result.candidates[0].content.parts[0].text);
	} catch {
		return Response.json(
			{ message: "L'IA n'a pas pu proposer de tâches. Réessayez." },
			{ status: 502 },
		);
	}

	return Response.json(tasks);
}
