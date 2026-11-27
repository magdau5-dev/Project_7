'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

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

	if (pathname === '/projects' || pathname === '/dashboard') {
		return (
			<header className='flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 md:px-12'>
				<div className='flex items-center gap-4'>
					<Link className='text-2xl font-black uppercase tracking-tight text-[#c65300]' href='/'>
						Abricot
					</Link>
					<button
						className='border-0 bg-transparent text-sm text-grey-600 underline'
						type='button'
						onClick={handleLogout}
					>
						Déconnexion
					</button>
				</div>
				<nav aria-label='Navigation principale' className='flex flex-wrap items-center gap-3'>
					<Link
						className={pathname === '/dashboard' ? 'rounded bg-[#1d1d1d] px-4 py-2 text-sm text-white' : 'rounded px-4 py-2 text-sm text-orange-dark'}
						href='/dashboard'
						aria-current={pathname === '/dashboard' ? 'page' : undefined}
					>
						Tableau de bord
					</Link>
					<Link
						className={pathname === '/projects' ? 'rounded bg-[#1d1d1d] px-4 py-2 text-sm text-white' : 'rounded px-4 py-2 text-sm text-orange-dark'}
						href='/projects'
						aria-current={pathname === '/projects' ? 'page' : undefined}
					>
						Projets
					</Link>
				</nav>
			</header>
		);
	}

	return (
		<header className='bg-[#f7f8fa] py-8 text-center text-2xl font-black uppercase tracking-tight text-[#c65300]'>
			<span className='block px-8 md:w-2/5'>Abricot</span>
		</header>
	);
}
