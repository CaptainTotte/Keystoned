import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Keystoned",
  description: "Mythic+ turneringsplattform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" className="dark">
      <body
        className={`${inter.variable} font-sans bg-gray-950 text-white antialiased`}
      >
        <nav className="border-b border-gray-800 bg-gray-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-white"
            >
              Keystoned
            </Link>
            <div className="flex items-center gap-6">
              <Link
                href="/tournaments"
                className="text-sm font-medium text-gray-300 transition hover:text-white"
              >
                Turneringar
              </Link>
              <Link
                href="/admin"
                className="text-sm font-medium text-gray-300 transition hover:text-white"
              >
                Admin
              </Link>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
