import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Cherche des utilisateurs par nom ou email : /api/users/search?query=ali
export async function GET(request) {
	const query = request.nextUrl.searchParams.get('query');
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	let response;
	try {
		response = await fetch(`${API_URL}/users/search?query=${encodeURIComponent(query)}`, {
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

	return Response.json(result.data.users);
}
