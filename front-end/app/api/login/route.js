import { cookies } from 'next/headers';

// Adresse du backend
const API_URL = 'http://localhost:8000';

// Cette route reçoit l'email et le mot de passe de la page de connexion,
// les envoie au backend, puis enregistre le token dans un cookie.
export async function POST(request) {
	const { email, password } = await request.json();

	let response;
	try {
		response = await fetch(`${API_URL}/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password }),
		});
	} catch {
		// Le backend ne répond pas (par exemple, il n'est pas démarré)
		return Response.json(
			{ message: 'Le serveur ne répond pas. Réessayez plus tard.' },
			{ status: 503 },
		);
	}

	const result = await response.json();

	// Mauvais email ou mot de passe : on renvoie le message du backend
	if (!response.ok) {
		return Response.json({ message: result.message }, { status: response.status });
	}

	// On garde le token dans un cookie "httpOnly" :
	// le JavaScript du navigateur ne peut pas le lire, c'est plus sûr que le localStorage.
	const cookieStore = await cookies();
	cookieStore.set('token', result.data.token, {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		maxAge: 60 * 60 * 24 * 7, // 7 jours, comme le token du backend
	});

	return Response.json({ message: 'Connexion réussie' });
}
