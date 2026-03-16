import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Your Name — AI Engineering",
  description:
    "AI / ML engineering portfolio. Projects, notes, and a daily log of what I’m actually working on.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen bg-neutral-50 text-neutral-900">
          <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-10">
            <header className="mb-10 flex items-baseline justify-between">
              <div>
                <Link href="/" className="text-sm font-semibold tracking-tight">
                  Your Name
                </Link>
                <p className="mt-1 text-xs text-neutral-500">
                  AI / ML Engineering · Learning in public
                </p>
              </div>
              <nav className="flex gap-5 text-xs text-neutral-600">
                <Link href="/projects">Projects</Link>
                <Link href="/blogs">Blogs</Link>
                <Link href="/today">Today</Link>
                <Link href="/about">About</Link>
              </nav>
            </header>
            <main className="flex-1 pb-16">{children}</main>
            <footer className="mt-auto border-t border-neutral-200 pt-4 text-xs text-neutral-500">
              <p>Built to be simple, readable, and easy to maintain.</p>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
