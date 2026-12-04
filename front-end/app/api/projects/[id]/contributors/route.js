import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Ajoute un contributeur au projet grâce à son email
export async function POST(request, { params }) {
	const { id } = await params;
	const cookieStore = await cookies();
	const token = cookieStore.get('token');

	if (!token) {
		return Response.json({ message: 'Vous devez être connecté' }, { status: 401 });
	}

	const { email } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/projects/${id}/contributors`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token.value}`,
			},
			body: JSON.stringify({ email }),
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
