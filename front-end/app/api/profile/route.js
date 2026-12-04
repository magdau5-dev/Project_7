import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Récupère l'utilisateur connecté : id, nom et email
export async function GET() {
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	let response;
	try {
		response = await fetch(`${API_URL}/auth/profile`, {
			headers: { Authorization: `Bearer ${token.value}` },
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

	return Response.json(result.data.user);
}

// Modifie l'utilisateur connecté : nom et email
export async function PUT(request) {
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	const { name, email } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/auth/profile`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token.value}`,
			},
			body: JSON.stringify({ name, email }),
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

	return Response.json(result.data.user);
}
