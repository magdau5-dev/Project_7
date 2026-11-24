import { NextResponse } from 'next/server';

// S'exécute avant les pages listées dans "matcher" :
// sans token, on renvoie vers la page de connexion
export function proxy(request) {
	const token = request.cookies.get('token');

	if (!token) {
		return NextResponse.redirect(new URL('/login', request.url));
	}

	return NextResponse.next();
}

// Pages réservées aux utilisateurs connectés
export const config = {
	matcher: ['/dashboard/:path*', '/projects/:path*', '/account/:path*'],
};
