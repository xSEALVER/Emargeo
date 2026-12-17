// Création des comptes formateurs et étudiants (EF-40, EF-41, EF-48, EF-51, EF-61).
// Un seul service, pour ne pas écrire la création deux fois : l'écran du super admin
// l'utilise déjà, et la création d'un étudiant par le formateur (EF-48) peut le reprendre.
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { generateTemporaryPassword, hashPassword } from "@/lib/password";
import { CONNEXION_ESSAIS_MAX } from "@/lib/rules/durees";
import { buildUsername, firstFreeUsername } from "@/lib/username";
import { ErreurMetier } from "./erreurs";

export type RoleCompte = "FORMATEUR" | "ETUDIANT";

export type NouveauCompte = {
  role: RoleCompte;
  prenom: string;
  nom: string;
  email: string;
  ecoleId: string;
};

/** Identifiant et mot de passe temporaire, à afficher une seule fois : jamais stockés en clair. */
export type CompteCree = { username: string; name: string; motDePasse: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function creerCompte(compte: NouveauCompte): Promise<CompteCree> {
  const prenom = compte.prenom.trim();
  const nom = compte.nom.trim();
  const email = compte.email.trim().toLowerCase();

  if (compte.role !== "FORMATEUR" && compte.role !== "ETUDIANT") {
    throw new ErreurMetier("CHAMP_MANQUANT", "Choisis le type de compte : formateur ou étudiant.");
  }
  if (!prenom || !nom) throw new ErreurMetier("CHAMP_MANQUANT", "Le prénom et le nom sont obligatoires.");
  if (!EMAIL.test(email)) throw new ErreurMetier("CHAMP_MANQUANT", "L'e-mail n'est pas valide.");

  let base: string;
  try {
    base = buildUsername(prenom, nom);
  } catch {
    throw new ErreurMetier("CHAMP_MANQUANT", "Le prénom et le nom doivent contenir au moins une lettre.");
  }

  const ecole = await db.ecole.findUnique({ where: { id: compte.ecoleId }, select: { id: true } });
  if (!ecole) throw new ErreurMetier("CHAMP_MANQUANT", "Choisis l'école du compte.");

  const motDePasse = generateTemporaryPassword();
  const passwordHash = await hashPassword(motDePasse);
  const name = `${prenom} ${nom}`;

  // Deux créations simultanées peuvent viser le même identifiant : on réessaie avec le suivant.
  for (let essai = 0; essai < 3; essai++) {
    const pris = await db.user.findMany({
      where: { username: { startsWith: base } },
      select: { username: true },
    });
    const username = firstFreeUsername(base, pris.map((u) => u.username));
    try {
      await db.user.create({
        data: {
          username,
          email,
          name,
          role: compte.role,
          passwordHash,
          mustChangePassword: true, // EF-60
          ecoleId: ecole.id,
        },
      });
      return { username, name, motDePasse };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        const champs = String(e.meta?.target ?? "");
        if (champs.includes("email")) {
          throw new ErreurMetier("EMAIL_PRIS", "Cet e-mail est déjà utilisé par un autre compte.");
        }
        continue; // identifiant pris entre-temps
      }
      throw e;
    }
  }
  throw new ErreurMetier("IDENTIFIANT_PRIS", "Impossible de créer l'identifiant, réessaie.");
}

/** Formateurs et étudiants de toutes les écoles, pour le super admin (EF-54). Jamais de passwordHash. */
export function listerComptes() {
  return db.user.findMany({
    where: { role: { in: ["FORMATEUR", "ETUDIANT"] } },
    select: {
      id: true,
      username: true,
      name: true,
      role: true,
      failedLogins: true,
      ecole: { select: { name: true } },
    },
    orderBy: [{ ecole: { name: "asc" } }, { role: "asc" }, { name: "asc" }],
  });
}

/** Vrai si le compte est bloqué après trop de mots de passe faux (proposé). */
export function estBloque(compte: { failedLogins: number }): boolean {
  return compte.failedLogins >= CONNEXION_ESSAIS_MAX;
}

/** Débloque un compte : ses essais de connexion ratés repartent de zéro (proposé). */
export async function debloquerCompte(userId: string): Promise<void> {
  const { count } = await db.user.updateMany({ where: { id: userId }, data: { failedLogins: 0 } });
  if (count === 0) throw new ErreurMetier("COMPTE_INCONNU", "Ce compte n'existe pas.");
}
