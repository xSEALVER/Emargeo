// Séances du formateur (EF-10, EF-44) : seulement les siennes.
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ajouterJours, dateParis, minuitParis } from "@/lib/emploi-du-temps";
import { instantParis, problemeHoraires, TITRE_MAX } from "@/lib/rules/creation-seance";
import { idSeance } from "@/lib/rules/id-seance";
import { etatPourFormateur, type EtatSeanceFormateur } from "@/lib/rules/signature";
import { ErreurMetier } from "./erreurs";

export type SeanceFormateur = {
  id: string;
  titre: string;
  matiere: string;
  classe: string;
  debut: Date;
  fin: Date;
  etat: EtatSeanceFormateur;
  signees: number;
  inscrits: number;
};

const LIMITE = 10;

const champs = {
  id: true,
  title: true,
  startsAt: true,
  endsAt: true,
  signaturesClosedAt: true,
  matiere: { select: { name: true } },
  classe: { select: { name: true, _count: { select: { inscriptions: true } } } },
  _count: { select: { presences: { where: { removedAt: null } } } },
} as const;

/** Séances du formateur : celles d'aujourd'hui (à Paris), les 10 prochaines et les 10 dernières. */
export async function seancesDuFormateur(
  formateurId: string,
  now: Date,
): Promise<{ aujourdhui: SeanceFormateur[]; aVenir: SeanceFormateur[]; passees: SeanceFormateur[] }> {
  const jour = dateParis(now);
  const debutJour = minuitParis(jour);
  const finJour = minuitParis(ajouterJours(jour, 1));

  const [aujourdhui, aVenir, passees] = await Promise.all([
    db.session.findMany({
      where: { formateurId, startsAt: { gte: debutJour, lt: finJour } },
      select: champs,
      orderBy: { startsAt: "asc" },
    }),
    db.session.findMany({
      where: { formateurId, startsAt: { gte: finJour } },
      select: champs,
      orderBy: { startsAt: "asc" },
      take: LIMITE,
    }),
    db.session.findMany({
      where: { formateurId, startsAt: { lt: debutJour } },
      select: champs,
      orderBy: { startsAt: "desc" },
      take: LIMITE,
    }),
  ]);

  const versCarte = (s: (typeof aujourdhui)[number]): SeanceFormateur => ({
    id: s.id,
    titre: s.title,
    matiere: s.matiere.name,
    classe: s.classe.name,
    debut: s.startsAt,
    fin: s.endsAt,
    etat: etatPourFormateur(s, now),
    signees: s._count.presences,
    inscrits: s.classe._count.inscriptions,
  });

  return { aujourdhui: aujourdhui.map(versCarte), aVenir: aVenir.map(versCarte), passees: passees.map(versCarte) };
}

/** Choix du formulaire de création : les classes de l'école du formateur (EF-32, EF-57) et les matières. */
export async function choixCreation(ecoleId: string | null) {
  const [classes, matieres] = await Promise.all([
    ecoleId
      ? db.classe.findMany({ where: { ecoleId }, select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([]),
    db.matiere.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return { classes, matieres };
}

export type NouvelleSeance = {
  formateurId: string;
  titre: string;
  matiereId: string;
  classeId: string;
  /** « HH:MM », heure de Paris, le jour même. */
  debut: string;
  fin: string;
  now: Date;
};

/**
 * Crée une séance du jour pour ce formateur (EF-10). La classe doit être de son école (EF-32).
 * Identifiant lisible (lib/rules/id-seance.ts), suivi de « -2 », « -3 »... s'il est déjà pris.
 * Lève une ErreurMetier en cas de refus.
 */
export async function creerSeance(p: NouvelleSeance): Promise<{ id: string }> {
  const formateur = await db.user.findUnique({
    where: { id: p.formateurId },
    select: { username: true, ecoleId: true },
  });
  if (!formateur?.ecoleId) throw new ErreurMetier("ACCES_REFUSE", "Ton compte n'est rattaché à aucune école.");

  const titre = p.titre.trim().replace(/\s+/g, " ");
  if (!titre) throw new ErreurMetier("CHAMP_MANQUANT", "Le titre est obligatoire.");
  if (titre.length > TITRE_MAX) throw new ErreurMetier("CHAMP_MANQUANT", `Le titre dépasse ${TITRE_MAX} caractères.`);

  const jour = dateParis(p.now);
  const debut = instantParis(jour, p.debut);
  const fin = instantParis(jour, p.fin);
  const probleme = problemeHoraires(debut, fin);
  if (probleme) throw new ErreurMetier("HORAIRES_INVALIDES", probleme);
  if (fin! <= p.now) throw new ErreurMetier("HORAIRES_INVALIDES", "Cette séance serait déjà terminée.");

  const [classe, matiere] = await Promise.all([
    db.classe.findFirst({ where: { id: p.classeId, ecoleId: formateur.ecoleId }, select: { id: true, name: true } }),
    db.matiere.findUnique({ where: { id: p.matiereId }, select: { id: true, name: true } }),
  ]);
  if (!classe) throw new ErreurMetier("CHAMP_MANQUANT", "Choisis une classe de ton école.");
  if (!matiere) throw new ErreurMetier("CHAMP_MANQUANT", "Choisis une matière.");

  const base = idSeance({ formateur: formateur.username, classe: classe.name, matiere: matiere.name, startsAt: debut! });
  const data = {
    title: titre,
    startsAt: debut!,
    endsAt: fin!,
    matiereId: matiere.id,
    classeId: classe.id,
    ecoleId: formateur.ecoleId, // l'école vient du compte, jamais du formulaire (EF-32)
    formateurId: p.formateurId,
  };

  // Deux créations simultanées peuvent viser le même identifiant : on réessaie avec le suivant.
  for (let essai = 0; essai < 3; essai++) {
    const pris = new Set(
      (await db.session.findMany({ where: { id: { startsWith: base } }, select: { id: true } })).map((s) => s.id),
    );
    let id = base;
    for (let n = 2; pris.has(id); n++) id = `${base}-${n}`;
    try {
      await db.session.create({ data: { id, ...data } });
      return { id };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  throw new ErreurMetier("IDENTIFIANT_PRIS", "Impossible de créer la séance, réessaie.");
}
