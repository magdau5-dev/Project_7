import Link from 'next/link';

export default function RegisterPage() {
	return (
		<main className='flex flex-1 bg-[#f7f8fa] text-[#171717]'>
			<section className='flex w-full items-center justify-center px-8 pb-12 md:w-2/5'>
				<div className='w-full max-w-xs'>
					<h1 className='mb-8 text-center text-2xl font-bold text-[#b94a00]'>
						Inscription
					</h1>
					<form className='flex flex-col'>
						<label className='mb-2 text-sm' htmlFor='register-email'>Email</label>
						<input
							id='register-email'
							type='email'
							className='mb-5 w-full rounded border border-solid border-[#d6d6d6] bg-white p-3 text-[#171717]'
							disabled
						/>

						<label className='mb-2 text-sm' htmlFor='register-password'>Mot de passe</label>
						<input
							id='register-password'
							type='password'
							className='mb-6 w-full rounded border border-solid border-[#d6d6d6] bg-white p-3 text-[#171717]'
							disabled
						/>

						<button
							className='w-full cursor-not-allowed rounded border-0 bg-[#1d1d1d] p-3 text-white'
							type='submit'
							disabled
						>
							S&apos;inscrire
						</button>
					</form>
					<p className='mt-3 text-center text-sm text-[#595959]'>
						L&apos;inscription sera disponible prochainement.
					</p>
					<p className='mt-16 text-center text-sm leading-normal'>
						Déjà inscrit ?{' '}
						<Link className='text-[#b94a00] underline' href='/login'>
							Se connecter
						</Link>
					</p>
				</div>
			</section>
			<div className='hidden flex-1 bg-[#e7e7e7] md:-mt-24 md:block' aria-hidden='true' />
		</main>
	);
}
