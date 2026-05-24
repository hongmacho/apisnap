import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ApiSnap — API Response Snapshot & Diff Tool",
  description: "Capture, compare, and track API response changes over time",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <header className="border-b">
          <div className="container mx-auto px-4 h-14 flex items-center gap-6">
            <Link href="/" className="font-bold text-lg">
              ApiSnap
            </Link>
            <nav className="flex gap-4 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">
                Capture
              </Link>
              <Link href="/diff" className="hover:text-foreground transition-colors">
                Diff
              </Link>
            </nav>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
