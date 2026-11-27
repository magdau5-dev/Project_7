'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Footer() {
	const pathname = usePathname();

	// Pas de footer sur les pages de connexion et d'inscription
	if (pathname === '/login' || pathname === '/register') {
		return null;
	}

	return (
		<footer className='flex items-center justify-between bg-white px-7.5 py-6'>
			<Image src='/images/logo-black.svg' alt='Abricot' width={101} height={13} />
			<p>Abricot 2025</p>
		</footer>
	);
}
