import { NextResponse } from 'next/server';

const API_URL = 'http://localhost:8000';

// S'exécute avant les pages listées dans "matcher" :
// le backend vérifie le token avant d'afficher la page
export async function proxy(request) {
	const token = request.cookies.get('token');

	if (!token || !token.value) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	let response;
	try {
		response = await fetch(`${API_URL}/auth/profile`, {
			headers: { Authorization: `Bearer ${token.value}` },
			cache: 'no-store',
		});
	} catch {
		return NextResponse.json(
			{ message: 'Le serveur ne répond pas. Réessayez plus tard.' },
			{ status: 503 },
		);
	}

	if (response.status === 401) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	if (!response.ok) {
		return NextResponse.json(
			{ message: "Impossible de vérifier l'authentification. Réessayez plus tard." },
			{ status: 502 },
		);
	}

	return NextResponse.next();
}

// Pages réservées aux utilisateurs connectés
export const config = {
	matcher: ['/dashboard/:path*', '/projects/:path*', '/account/:path*'],
};
