'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
	const pathname = usePathname();

	if (pathname === '/projects') {
		return (
			<header className='flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 md:px-12'>
				<Link className='text-2xl font-black uppercase tracking-tight text-[#c65300]' href='/'>
					Abricot
				</Link>
				<nav aria-label='Navigation principale' className='flex flex-wrap items-center gap-3'>
					<button
						className='cursor-not-allowed border-0 bg-transparent px-3 py-2 text-sm text-[#595959]'
						type='button'
						disabled
					>
						Tableau de bord (bientôt)
					</button>
					<Link className='rounded bg-[#1d1d1d] px-4 py-2 text-sm text-white' href='/projects' aria-current='page'>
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
