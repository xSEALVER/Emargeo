import type { Metadata } from "next";
import { KeepAlive } from "@/components/keep-alive";
import "./globals.css";

export const metadata: Metadata = {
  title: "Emargeo",
  description: "Émargement électronique",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh antialiased">
        <KeepAlive />
        {children}
      </body>
    </html>
  );
}
