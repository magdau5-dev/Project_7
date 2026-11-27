'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

// Classes communes aux deux liens du menu
const linkClasses =
	'group flex flex-1 items-center justify-center gap-2 rounded-[10px] py-4 md:w-62 md:flex-none md:gap-4 md:py-6.75';
const activeLink = `${linkClasses} bg-grey-950 text-white`;
const inactiveLink = `${linkClasses} bg-white text-orange-dark hover:bg-grey-950 hover:text-white`;

// Les icônes sont orange : "brightness-0 invert" les rend blanches
const activeIcon = 'brightness-0 invert';
const inactiveIcon = 'group-hover:brightness-0 group-hover:invert';

const avatarClasses = 'flex size-12 items-center justify-center rounded-full text-sm md:size-16.25';

export default function Header() {
	const pathname = usePathname();
	const router = useRouter();

	async function handleLogout() {
		await fetch('/api/logout', { method: 'POST' });
		router.push('/login');
	}

	// Les pages de connexion et d'inscription ont leur propre logo : pas de header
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
					className={isDashboard ? activeLink : inactiveLink}
					href='/dashboard'
					aria-current={isDashboard ? 'page' : undefined}
				>
					<Image
						src='/icons/dashboard.svg'
						alt=''
						width={24}
						height={24}
						className={isDashboard ? activeIcon : inactiveIcon}
					/>
					Tableau de bord
				</Link>
				<Link
					className={isProjects ? activeLink : inactiveLink}
					href='/projects'
					aria-current={isProjects ? 'page' : undefined}
				>
					<Image
						src='/icons/folder.svg'
						alt=''
						width={29}
						height={22}
						className={isProjects ? activeIcon : inactiveIcon}
					/>
					Projets
				</Link>
			</nav>

			<Link
				className={
					isAccount
						? `${avatarClasses} bg-orange-dark text-white`
						: `${avatarClasses} bg-orange-light hover:bg-orange-dark hover:text-white`
				}
				href='/account'
				aria-label='Mon compte'
				aria-current={isAccount ? 'page' : undefined}
			>
				AD
			</Link>
		</header>
	);
}
