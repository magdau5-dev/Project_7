'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getInitials } from './utils';

export default function Header() {
	const pathname = usePathname();
	const router = useRouter();
	// Personne connectée (pour les initiales de l'avatar)
	const [user, setUser] = useState(null);

	// À chaque changement de page, on recharge la personne connectée
	// (par exemple juste après la connexion)
	useEffect(() => {
		// Connexion / inscription : personne n'est connecté, on ne demande pas le profil
		// (sinon l'API répond 401 et une erreur s'affiche dans la console)
		if (pathname === '/login' || pathname === '/register') {
			return;
		}

		async function loadUser() {
			const response = await fetch('/api/profile');
			const data = await response.json();
			if (response.ok) {
				setUser(data);
			}
		}

		loadUser();

		// La page Mon compte envoie "profile-updated" après un enregistrement :
		// on recharge la personne pour mettre à jour les initiales
		window.addEventListener('profile-updated', loadUser);
		// Avant de changer de page, on arrête d'écouter (sinon on écouterait plusieurs fois)
		return () => window.removeEventListener('profile-updated', loadUser);
	}, [pathname]);

	async function handleLogout() {
		await fetch('/api/logout', { method: 'POST' });
		router.push('/login');
	}

	// Pas de header sur les pages de connexion et d'inscription
	if (pathname === '/login' || pathname === '/register') {
		return null;
	}

	const isDashboard = pathname === '/dashboard';
	// startsWith : la page d'un projet (/projects/12) active aussi le lien Projets
	const isProjects = pathname.startsWith('/projects');
	const isAccount = pathname === '/account';

	return (
		<header className='flex flex-wrap items-center justify-between gap-4 bg-white px-4 py-2 shadow-xs xl:flex-nowrap xl:px-25'>
			<Link href='/dashboard'>
				{/* eager : le logo est visible tout de suite, on le charge sans attendre */}
				<Image src='/images/logo-orange.svg' alt='Abricot' width={147} height={19} loading='eager' />
			</Link>

			{/* Sur mobile, le menu passe sur une deuxième ligne */}
			<nav aria-label='Navigation principale' className='order-last flex w-full gap-4 xl:order-0 xl:w-auto'>
				<Link
					className={isDashboard ? 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-grey-950 py-4 text-white xl:w-62 xl:flex-none xl:gap-4 xl:py-6.75' : 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-white py-4 text-orange-dark xl:w-62 xl:flex-none xl:gap-4 xl:py-6.75'}
					href='/dashboard'
					aria-current={isDashboard ? 'page' : undefined}
				>
					<Image
						src={isDashboard ? '/icons/dashboard-white.svg' : '/icons/dashboard.svg'}
						alt=''
						width={24}
						height={24}
					/>
					Tableau de bord
				</Link>
				<Link
					className={isProjects ? 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-grey-950 py-4 text-white xl:w-62 xl:flex-none xl:gap-4 xl:py-6.75' : 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-white py-4 text-orange-dark xl:w-62 xl:flex-none xl:gap-4 xl:py-6.75'}
					href='/projects'
					aria-current={isProjects ? 'page' : undefined}
				>
					<Image
						src={isProjects ? '/icons/folder-white.svg' : '/icons/folder.svg'}
						alt=''
						width={29}
						height={22}
					/>
					Projets
				</Link>
			</nav>

			{/* À droite : l'avatar (Mon compte) et le bouton de déconnexion */}
			<div className='flex items-center gap-3'>
				{/* Le nom du lien contient les initiales visibles (WCAG 2.5.3) */}
				<Link
					className={isAccount ? 'flex size-12 items-center justify-center rounded-full bg-orange-dark text-sm text-white uppercase xl:size-16.25' : 'flex size-12 items-center justify-center rounded-full bg-orange-light text-sm uppercase xl:size-16.25'}
					href='/account'
					aria-label={user ? getInitials(user) + ' - Mon compte' : 'Mon compte'}
					aria-current={isAccount ? 'page' : undefined}
				>
					{user && getInitials(user)}
				</Link>

				{/* Seulement l'icône de porte : aria-label donne le nom du bouton */}
				<button
					className='flex size-12 items-center justify-center rounded-[10px] border border-solid border-grey-200 bg-white hover:bg-orange-light'
					type='button'
					aria-label='Déconnexion'
					onClick={handleLogout}
				>
					<Image src='/icons/logout.svg' alt='' width={22} height={22} />
				</button>
			</div>
		</header>
	);
}
