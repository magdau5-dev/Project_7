'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const router = useRouter();

	async function handleSubmit(event) {
		// Empêche le rechargement de la page
		event.preventDefault();
		setError('');

		const response = await fetch('/api/register', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password }),
		});

		if (!response.ok) {
			const result = await response.json();
			setError(result.message);
			return;
		}

		// Compte créé et connecté : on va au tableau de bord
		router.push('/dashboard');
	}

	return (
		<main className='flex flex-1'>
			{/* Colonne de gauche : logo, formulaire et lien de connexion */}
			<section className='flex w-full flex-col items-center justify-between gap-16 px-8 py-14 md:w-2/5'>
				<Image src='/images/logo-orange.svg' alt='Abricot' width={253} height={32} />

				<div className='w-full max-w-70.5'>
					<h1 className='mb-8 text-center text-[40px] font-bold text-orange'>
						Inscription
					</h1>
					{/* role='alert' : le lecteur d'écran lit l'erreur dès qu'elle apparaît */}
					{error && (
						<p role='alert' className='mb-4 text-center text-sm text-red-700'>
							{error}
						</p>
					)}
					<form className='flex flex-col' onSubmit={handleSubmit}>
						<label className='mb-2 text-sm' htmlFor='register-email'>Email</label>
						<input
							id='register-email'
							name='email'
							type='email'
							autoComplete='email'
							required
							className='mb-7 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>

						<label className='mb-2 text-sm' htmlFor='register-password'>Mot de passe</label>
						<input
							id='register-password'
							name='password'
							type='password'
							autoComplete='new-password'
							required
							className='mb-7 h-13.25 w-full rounded border border-solid border-grey-200 bg-white px-4'
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>

						<button
							className='h-12.5 self-center rounded-[10px] border-0 bg-grey-800 px-18.5 text-white'
							type='submit'
						>
							S&apos;inscrire
						</button>
					</form>
				</div>

				<p className='w-full max-w-70.5 text-center text-sm'>
					Déjà inscrit ?{' '}
					<Link className='text-orange-dark underline' href='/login'>
						Se connecter
					</Link>
				</p>
			</section>

			{/* Colonne de droite : photo décorative, cachée sur mobile */}
			<div className='hidden flex-1 bg-[url(/images/register.jpg)] bg-cover bg-right md:block' />
		</main>
	);
}
