'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Header() {
	const pathname = usePathname();
	const router = useRouter();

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
		<header className='flex flex-wrap items-center justify-between gap-4 bg-white px-4 py-2 shadow-xs md:flex-nowrap md:px-25'>
			<div className='flex items-center gap-4'>
				<Link href='/dashboard'>
					<Image src='/images/logo-orange.svg' alt='Abricot' width={147} height={19} />
				</Link>
				<button
					className='border-0 bg-transparent text-sm text-grey-600 underline'
					type='button'
					onClick={handleLogout}
				>
					Déconnexion
				</button>
			</div>

			{/* Sur mobile, le menu passe sur une deuxième ligne */}
			<nav aria-label='Navigation principale' className='order-last flex w-full gap-4 md:order-none md:w-auto'>
				<Link
					className={isDashboard ? 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-grey-950 py-4 text-white md:w-62 md:flex-none md:gap-4 md:py-6.75' : 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-white py-4 text-orange-dark md:w-62 md:flex-none md:gap-4 md:py-6.75'}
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
					className={isProjects ? 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-grey-950 py-4 text-white md:w-62 md:flex-none md:gap-4 md:py-6.75' : 'flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-white py-4 text-orange-dark md:w-62 md:flex-none md:gap-4 md:py-6.75'}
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

			<Link
				className={isAccount ? 'flex size-12 items-center justify-center rounded-full bg-orange-dark text-sm text-white md:size-16.25' : 'flex size-12 items-center justify-center rounded-full bg-orange-light text-sm md:size-16.25'}
				href='/account'
				aria-label='Mon compte'
				aria-current={isAccount ? 'page' : undefined}
			>
				AD
			</Link>
		</header>
	);
}
