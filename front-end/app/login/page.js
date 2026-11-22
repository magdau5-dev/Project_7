'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	return (
		<main className='flex flex-1 bg-[#f7f8fa] text-[#171717]'>
			<section className='flex w-full items-center justify-center px-8 pb-12 md:w-2/5'>
				<div className='w-full max-w-xs'>
					<h1 className='mb-8 text-center text-2xl font-bold text-[#b94a00]'>
						Connexion
					</h1>
					<form className='flex flex-col'>
						<label className='mb-2 text-sm' htmlFor='email'>Email</label>
						<input
							id='email'
							name='email'
							type='email'
							autoComplete='email'
							className='mb-5 w-full rounded border border-solid border-[#d6d6d6] bg-white p-3 text-[#171717]'
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>

						<label className='mb-2 text-sm' htmlFor='password'>Mot de passe</label>
						<input
							id='password'
							name='password'
							type='password'
							autoComplete='current-password'
							className='mb-6 w-full rounded border border-solid border-[#d6d6d6] bg-white p-3 text-[#171717]'
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>

						<button
							className='w-full cursor-not-allowed rounded border-0 bg-[#1d1d1d] p-3 text-white'
							type='submit'
							disabled
						>
							Se connecter
						</button>
						<button
							className='mt-3 self-center cursor-not-allowed border-0 bg-transparent text-sm text-[#b94a00] underline'
							type='button'
							disabled
						>
							Mot de passe oublié ?
						</button>
					</form>
					<p className='mt-3 text-center text-sm text-[#595959]'>
						La connexion et la récupération du mot de passe seront disponibles prochainement.
					</p>
					<p className='mt-16 text-center text-sm leading-normal'>
						Pas encore de compte ?{' '}
						<Link className='text-[#b94a00] underline' href='/register'>
							Créer un compte
						</Link>
					</p>
				</div>
			</section>
			<div className='hidden flex-1 bg-[#e7e7e7] md:-mt-24 md:block' aria-hidden='true' />
		</main>
	);
}
