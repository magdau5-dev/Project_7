import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Modifie une tâche : titre, description, statut, échéance, personnes assignées
export async function PUT(request, { params }) {
	const { id, taskId } = await params;
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	const { title, description, status, priority, dueDate, assigneeIds } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/projects/${id}/tasks/${taskId}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token.value}`,
			},
			body: JSON.stringify({ title, description, status, priority, dueDate, assigneeIds }),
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
		// Erreur de validation : le détail est dans data.errors
		let message = result.message;
		if (result.data && result.data.errors) {
			message = result.data.errors[0].message;
		}
		return Response.json({ message: message }, { status: response.status });
	}

	return Response.json(result.data.task);
}

// Supprime une tâche
export async function DELETE(request, { params }) {
	const { id, taskId } = await params;
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	let response;
	try {
		response = await fetch(`${API_URL}/projects/${id}/tasks/${taskId}`, {
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${token.value}`,
			},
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
		return Response.json({ message: result.message }, { status: response.status });
	}

	return Response.json({ message: result.message });
}
