// Accueil du super admin : création des comptes formateurs et étudiants (EF-51, EF-61),
// ajout des écoles (EF-30) et liste des comptes de toutes les écoles (EF-54).
import type { Metadata } from "next";
import { CreerCompteForm } from "@/components/admin/creer-compte-form";
import { CreerEcoleForm } from "@/components/admin/creer-ecole-form";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";
import { Button } from "@/components/ui/button";
import { estBloque, listerComptes } from "@/lib/services/comptes";
import { debloquerCompteAction } from "./actions";
import { listerEcoles } from "@/lib/services/ecoles";

export const metadata: Metadata = { title: "Administration | Emargeo" };

export default async function AdminPage() {
  const user = await requireRole("SUPER_ADMIN");
  const [ecoles, comptes] = await Promise.all([listerEcoles(), listerComptes()]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Logo className="text-2xl" />
          <h1 className="text-3xl font-bold">Administration</h1>
          <p className="text-muted-foreground">Bonjour {user.name}</p>
        </div>
        <LogoutButton />
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(20rem,28rem)_1fr]">
        <div className="flex flex-col gap-8">
          <CreerCompteForm ecoles={ecoles} />
          <CreerEcoleForm ecoles={ecoles} />
        </div>

        <section
          aria-labelledby="titre-comptes"
          className="flex flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-6"
        >
          <header>
            <h2 id="titre-comptes" className="text-2xl font-bold">
              Comptes
            </h2>
            <p className="font-mono text-muted-foreground tabular-nums">
              {comptes.filter((c) => c.role === "FORMATEUR").length} formateurs ·{" "}
              {comptes.filter((c) => c.role === "ETUDIANT").length} étudiants
            </p>
          </header>

          {comptes.length === 0 ? (
            <p className="text-muted-foreground">Aucun compte pour l&apos;instant.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-sm text-muted-foreground">
                  <tr className="border-b-2 border-border">
                    <th className="py-2 pr-4 font-medium">Nom</th>
                    <th className="py-2 pr-4 font-medium">Identifiant</th>
                    <th className="py-2 pr-4 font-medium">Rôle</th>
                    <th className="py-2 pr-4 font-medium">École</th>
                    <th className="py-2 font-medium">Connexion</th>
                  </tr>
                </thead>
                <tbody>
                  {comptes.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0">
                      <td className="py-2.5 pr-4 font-semibold">{c.name}</td>
                      <td className="py-2.5 pr-4 font-mono text-sm">{c.username}</td>
                      <td className="py-2.5 pr-4">
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm">
                          {c.role === "FORMATEUR" ? "Formateur" : "Étudiant"}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{c.ecole?.name ?? "-"}</td>
                      <td className="py-2.5">
                        {estBloque(c) ? (
                          <form action={debloquerCompteAction} className="flex items-center gap-2">
                            <input type="hidden" name="id" value={c.id} />
                            <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-sm text-destructive">
                              Bloqué
                            </span>
                            <Button type="submit" size="sm" variant="outline" aria-label={`Débloquer ${c.name}`}>
                              Débloquer
                            </Button>
                          </form>
                        ) : (
                          <span className="text-sm text-muted-foreground">Actif</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
