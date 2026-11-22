import Link from 'next/link';
import styles from './page.module.css';

export default function LoginPage() {
	return (
		<main className={styles.page}>
			<section className={styles.content}>
				<div className={styles.formContainer}>
					<h1>Connexion</h1>
					<p className={styles.notice}>
						La connexion sera disponible prochainement.
					</p>

					<form>
						<label htmlFor='email'>Email</label>
						<input id='email' type='email' disabled />

						<label htmlFor='password'>Mot de passe</label>
						<input id='password' type='password' disabled />

						<button type='submit' disabled>
							Se connecter
						</button>
					</form>
					<p className={styles.switchPage}>
						Pas encore de compte ? <Link href='/register'>Créer un compte</Link>
					</p>
				</div>
			</section>
			<div className={styles.imagePlaceholder} aria-hidden='true' />
		</main>
	);
}
