import { Inter, Manrope } from "next/font/google";
import Header from "./Header";
import Footer from "./Footer";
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
      <body className="bg-grey-50 text-grey-950">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
