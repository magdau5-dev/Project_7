import { cookies } from 'next/headers';

const API_URL = 'http://localhost:8000';

// Cette route envoie l'email et le mot de passe au backend pour créer le compte,
// puis enregistre le token dans un cookie (l'utilisateur est directement connecté).
export async function POST(request) {
	const { email, password } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/auth/register`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password }),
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
		// Erreur de validation (mot de passe trop simple...) : le détail est dans data.errors
		let message = result.message;
		if (result.data && result.data.errors) {
			message = result.data.errors[0].message;
		}
		return Response.json({ message: message }, { status: response.status });
	}

	const cookieStore = await cookies();
	cookieStore.set('token', result.data.token, {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		maxAge: 60 * 60 * 24 * 7, // 7 jours, comme le token du backend
	});

	return Response.json({ message: 'Inscription réussie' });
}
