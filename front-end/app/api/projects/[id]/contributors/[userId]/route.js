import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Retire un contributeur du projet
export async function DELETE(request, { params }) {
	const { id, userId } = await params;
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	let response;
	try {
		response = await fetch(`${API_URL}/projects/${id}/contributors/${userId}`, {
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
