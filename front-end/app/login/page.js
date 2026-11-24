'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	return (
		<main className='flex flex-1'>
			{/* Colonne de gauche : logo, formulaire et lien d'inscription */}
			<section className='flex w-full flex-col items-center justify-between gap-16 px-8 py-14 md:w-2/5'>
				<Image src='/images/logo-orange.svg' alt='Abricot' width={253} height={32} />

				<div className='w-full max-w-[282px]'>
					<h1 className='mb-8 text-center text-[40px] font-bold text-orange'>
						Connexion
					</h1>
					<form className='flex flex-col'>
						<label className='mb-2 text-sm' htmlFor='email'>Email</label>
						<input
							id='email'
							name='email'
							type='email'
							autoComplete='email'
							className='mb-7 h-[53px] w-full rounded border border-solid border-grey-200 bg-white px-4'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>

						<label className='mb-2 text-sm' htmlFor='password'>Mot de passe</label>
						<input
							id='password'
							name='password'
							type='password'
							autoComplete='current-password'
							className='mb-7 h-[53px] w-full rounded border border-solid border-grey-200 bg-white px-4'
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>

						<button
							className='h-[50px] cursor-not-allowed self-center rounded-[10px] border-0 bg-grey-800 px-[74px] text-white'
							type='submit'
							disabled
						>
							Se connecter
						</button>
						<button
							className='mt-5 cursor-not-allowed self-center border-0 bg-transparent text-sm text-orange-dark underline'
							type='button'
							disabled
						>
							Mot de passe oublié ?
						</button>
					</form>
					<p className='mt-3 text-center text-sm text-grey-600'>
						La connexion et la récupération du mot de passe seront disponibles prochainement.
					</p>
				</div>

				<p className='w-full max-w-[282px] text-sm'>
					Pas encore de compte ?{' '}
					<Link className='text-orange-dark underline' href='/register'>
						Créer un compte
					</Link>
				</p>
			</section>

			{/* Colonne de droite : photo décorative, cachée sur mobile */}
			<div className='hidden flex-1 bg-[url(/images/login.jpg)] bg-cover bg-right md:block' />
		</main>
	);
}
