import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Ajoute un commentaire sur une tâche
export async function POST(request, { params }) {
	const { id, taskId } = await params;
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	const { content } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/projects/${id}/tasks/${taskId}/comments`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token.value}`,
			},
			body: JSON.stringify({ content }),
		});
	} catch {
		// Le backend ne répond pas
		return Response.json(
			{ message: 'Le serveur ne répond pas. Réessayez plus tard.' },
			{ status: 503 },
		);
	}

	const result = await response.json();

	if (!response.ok) {
		// Erreur de validation (commentaire vide...) : le détail est dans data.errors
		let message = result.message;
		if (result.data && result.data.errors) {
			message = result.data.errors[0].message;
		}
		return Response.json({ message: message }, { status: response.status });
	}

	return Response.json(result.data.comment, { status: 201 });
}
