// Séances de la semaine d'un étudiant (EF-72) : uniquement celles des classes où il est inscrit (EF-43).
import { db } from "@/lib/db";
import { dateParis, etatSeance, heureDuJourParis, peutSigner, type EtatSeance, type Semaine } from "@/lib/emploi-du-temps";

export type SeanceEdt = {
  id: string;
  titre: string;
  matiere: string;
  classe: string;
  formateur: string;
  debut: Date;
  fin: Date;
  /** Jour à Paris, « AAAA-MM-JJ ». */
  jour: string;
  moment: "matin" | "apres-midi";
  etat: EtatSeance;
  /** Signature possible maintenant : allume le liseré. */
  signatureOuverte: boolean;
};

export async function emploiDuTemps(studentId: string, semaine: Semaine, now: Date): Promise<SeanceEdt[]> {
  const seances = await db.session.findMany({
    where: {
      startsAt: { gte: semaine.debut, lt: semaine.fin },
      classe: { inscriptions: { some: { studentId } } },
    },
    select: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      signaturesClosedAt: true,
      matiere: { select: { name: true } },
      classe: { select: { name: true } },
      formateur: { select: { name: true } },
      presences: { where: { studentId, removedAt: null }, select: { id: true } },
      appels: { where: { studentId }, select: { present: true } },
    },
    orderBy: { startsAt: "asc" },
  });

  return seances.map((s) => {
    const pourEtat = {
      startsAt: s.startsAt,
      signaturesClosedAt: s.signaturesClosedAt,
      aSigne: s.presences.length > 0,
      presentAppel: s.appels[0]?.present ?? null,
    };
    return {
      id: s.id,
      titre: s.title,
      matiere: s.matiere.name,
      classe: s.classe.name,
      formateur: s.formateur.name,
      debut: s.startsAt,
      fin: s.endsAt,
      jour: dateParis(s.startsAt),
      moment: heureDuJourParis(s.startsAt) < 13 ? "matin" : "apres-midi", // EF-64
      etat: etatSeance(pourEtat, now),
      signatureOuverte: peutSigner(pourEtat, now),
    };
  });
}
