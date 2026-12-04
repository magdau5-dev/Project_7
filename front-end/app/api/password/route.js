import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Change le mot de passe : le backend demande l'ancien et le nouveau
export async function PUT(request) {
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	const { currentPassword, newPassword } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/auth/password`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token.value}`,
			},
			body: JSON.stringify({ currentPassword, newPassword }),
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

	return Response.json({ message: result.message });
}
