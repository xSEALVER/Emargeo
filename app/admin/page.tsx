import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";

// Provisoire : l'accueil complet arrive avec les écrans de cet espace.
export default async function AdminPage() {
  const user = await requireRole("SUPER_ADMIN");

  return (
    <main className="flex flex-col items-start gap-4 p-6">
      <h1 className="text-2xl font-bold">Administration</h1>
      <p>Bonjour {user.name}</p>
      <LogoutButton />
    </main>
  );
}
