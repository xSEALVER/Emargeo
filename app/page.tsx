// Provisoire : redirigera vers l'espace du rôle ou vers /connexion (voir app/index.md).
import { Logo } from "@/components/Logo";

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 p-6 text-center">
      <h1>
        <Logo className="text-5xl" />
      </h1>
      <p className="text-muted-foreground">Émargement électronique</p>
    </main>
  );
}
