// Accueil du super admin : création des comptes formateurs et étudiants (EF-51, EF-61),
// ajout des écoles (EF-30) et liste des comptes de toutes les écoles (EF-54).
import type { Metadata } from "next";
import { CreerCompteForm } from "@/components/admin/creer-compte-form";
import { CreerEcoleForm } from "@/components/admin/creer-ecole-form";
import { CarteCompte, LigneCompte } from "@/components/admin/ligne-compte";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";
import { estBloque, listerComptes } from "@/lib/services/comptes";
import { listerEcoles } from "@/lib/services/ecoles";

export const metadata: Metadata = { title: "Administration | Emargeo" };

export default async function AdminPage() {
  const user = await requireRole("SUPER_ADMIN");
  const [ecoles, comptes] = await Promise.all([listerEcoles(), listerComptes()]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col gap-6 p-4 sm:gap-8 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Logo className="text-2xl" />
          <h1 className="text-2xl font-bold sm:text-3xl">Administration</h1>
          <p className="text-muted-foreground">Bonjour {user.name}</p>
        </div>
        <LogoutButton />
      </header>

      <div className="grid items-start gap-6 sm:gap-8 xl:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <CreerCompteForm ecoles={ecoles} />
          <CreerEcoleForm ecoles={ecoles} />
        </div>

        <section
          aria-labelledby="titre-comptes"
          className="flex min-w-0 flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-6"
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
            <>
              {/* Téléphone : une carte par compte. */}
              <ul className="flex flex-col md:hidden">
                {comptes.map((c) => (
                  <CarteCompte key={c.id} compte={c} bloque={estBloque(c)} ecoles={ecoles} />
                ))}
              </ul>
              {/* Tablette et ordinateur : le tableau. */}
              <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="text-sm text-muted-foreground">
                  <tr className="border-b-2 border-border">
                    <th className="py-2 pr-4 font-medium">Nom</th>
                    <th className="py-2 pr-4 font-medium">Identifiant</th>
                    <th className="py-2 pr-4 font-medium">Rôle</th>
                    <th className="py-2 pr-4 font-medium">École</th>
                    <th className="py-2 pr-4 font-medium">Connexion</th>
                    <th className="py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {comptes.map((c) => (
                    <LigneCompte key={c.id} compte={c} bloque={estBloque(c)} ecoles={ecoles} />
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
