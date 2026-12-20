import { Suspense } from "react";
import { Inter, Manrope } from "next/font/google";
import Header from "./Header";
import Footer from "./Footer";
import { UserProvider } from "./UserContext";
import "./globals.css";

// Les deux polices de la maquette Figma
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata = {
  title: "Abricot",
  description: "Gestion de projets collaboratifs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${inter.variable} ${manrope.variable}`}>
      {/* suppressHydrationWarning : certaines extensions du navigateur (ex. ColorZilla)
          ajoutent un attribut sur <body>, ce qui ferait une erreur dans la console */}
      <body className="bg-grey-50 text-grey-950" suppressHydrationWarning>
        {/* UserProvider (Context) : la personne connectée est partagée avec toutes les pages */}
        <UserProvider>
          {/* Header et Footer lisent l'adresse de la page (usePathname) :
              Next.js demande de les mettre dans <Suspense> pour les pages comme /projects/12 */}
          <Suspense>
            <Header />
          </Suspense>
          {children}
          <Suspense>
            <Footer />
          </Suspense>
        </UserProvider>
      </body>
    </html>
  );
}
