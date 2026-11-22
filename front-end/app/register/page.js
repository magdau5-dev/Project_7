import Link from 'next/link';
import styles from '../login/page.module.css';

export default function RegisterPage() {
	return (
		<main className={styles.page}>
			<section className={styles.content}>
				<div className={styles.formContainer}>
					<h1>Inscription</h1>
					<p className={styles.notice}>
						L&apos;inscription sera disponible prochainement.
					</p>

					<form>
						<label htmlFor='register-email'>Email</label>
						<input id='register-email' type='email' disabled />

						<label htmlFor='register-password'>Mot de passe</label>
						<input id='register-password' type='password' disabled />

						<button type='submit' disabled>
							S&apos;inscrire
						</button>
					</form>

					<p className={styles.switchPage}>
						Déjà inscrit ? <Link href='/login'>Se connecter</Link>
					</p>
				</div>
			</section>
			<div className={styles.imagePlaceholder} aria-hidden='true' />
		</main>
	);
}
