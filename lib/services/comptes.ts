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
      ecoleId: true,
      failedLogins: true,
      ecole: { select: { name: true } },
    },
    orderBy: [{ ecole: { name: "asc" } }, { role: "asc" }, { name: "asc" }],
  });
}

export type ModificationCompte = {
  id: string;
  prenom: string;
  nom: string;
  username: string;
  role: RoleCompte;
  ecoleId: string;
};

/** prenom.nom, avec chiffres et tirets : « marie.dupont2 », « lea.de-la-tour » (EF-40). */
const IDENTIFIANT = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:[-.][a-z0-9]+)*$/;

/**
 * Modification d'un compte formateur ou étudiant par le super admin (EF-51).
 * Le nom et l'identifiant changent toujours. Le rôle et l'école ne changent que si le compte
 * n'a pas encore de données qui en dépendent : séances pour un formateur, classes, appel ou
 * présences pour un étudiant (décision d'Eric du 2026-12-17, sinon les écoles se mélangent, EF-31).
 */
export async function modifierCompte(m: ModificationCompte): Promise<void> {
  const prenom = m.prenom.trim();
  const nom = m.nom.trim();
  const username = m.username.trim().toLowerCase();

  if (m.role !== "FORMATEUR" && m.role !== "ETUDIANT") {
    throw new ErreurMetier("CHAMP_MANQUANT", "Choisis le rôle : formateur ou étudiant.");
  }
  if (!prenom || !nom) throw new ErreurMetier("CHAMP_MANQUANT", "Le prénom et le nom sont obligatoires.");
  if (!IDENTIFIANT.test(username)) {
    throw new ErreurMetier(
      "IDENTIFIANT_INVALIDE",
      "L'identifiant doit être de la forme prenom.nom : minuscules, chiffres, point et tiret seulement.",
    );
  }

  const compte = await db.user.findUnique({
    where: { id: m.id },
    select: {
      role: true,
      ecoleId: true,
      _count: { select: { sessionsCreated: true, inscriptions: true, appels: true, presences: true } },
    },
  });
  if (!compte || compte.role === "SUPER_ADMIN") throw new ErreurMetier("COMPTE_INCONNU", "Ce compte n'existe pas.");

  const ecole = await db.ecole.findUnique({ where: { id: m.ecoleId }, select: { id: true } });
  if (!ecole) throw new ErreurMetier("CHAMP_MANQUANT", "Choisis l'école du compte.");

  const changeRole = compte.role !== m.role;
  const changeEcole = compte.ecoleId !== ecole.id;
  if (changeRole || changeEcole) {
    const n = compte._count;
    const quoi = changeRole && changeEcole ? "son rôle et son école" : changeRole ? "son rôle" : "son école";
    if (compte.role === "FORMATEUR" && n.sessionsCreated > 0) {
      throw new ErreurMetier("COMPTE_UTILISE", `Ce formateur a déjà des séances : impossible de changer ${quoi}.`);
    }
    if (compte.role === "ETUDIANT" && n.inscriptions + n.appels + n.presences > 0) {
      throw new ErreurMetier(
        "COMPTE_UTILISE",
        `Cet étudiant est déjà inscrit dans une classe ou a déjà des présences : impossible de changer ${quoi}.`,
      );
    }
  }

  try {
    await db.user.update({
      where: { id: m.id },
      data: { name: `${prenom} ${nom}`, username, role: m.role, ecoleId: ecole.id },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new ErreurMetier("IDENTIFIANT_PRIS", `L'identifiant « ${username} » est déjà utilisé.`);
    }
    throw e;
  }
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
