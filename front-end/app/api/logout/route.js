import { cookies } from 'next/headers';

// Supprime le cookie du token : l'utilisateur est déconnecté
export async function POST() {
	const cookieStore = await cookies();
	cookieStore.delete('token');

	return Response.json({ message: 'Déconnexion réussie' });
}
