import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Abricot",
  description: "Gestion de projets collaboratifs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="bg-[#f7f8fa] py-8 text-center text-2xl font-black uppercase tracking-tight text-[#c65300]">
          <span className="block px-8 md:w-2/5">Abricot</span>
        </header>
        {children}
      </body>
    </html>
  );
}
