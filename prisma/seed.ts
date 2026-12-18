// Données de démonstration (EF-47), lancées à chaque démarrage de Docker.
// Relançable sans doublons : tout passe par des upsert sur des clés uniques,
// et les séances ont des identifiants fixes.
//
// TODO : utiliser lib/password.ts (Eric) quand il existera, au lieu de bcryptjs ici.
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { idSeance } from "../lib/rules/id-seance";

const db = new PrismaClient();

// Mot de passe de tous les comptes de démonstration.
const DEMO_PASSWORD = "demo1234";

const ECOLES = ["Paris", "Lille"] as const;
const MATIERES = ["2D", "3D", "Peinture", "Dessin", "Sculpture"] as const;

type Personne = { username: string; name: string; ecole?: (typeof ECOLES)[number]; temp?: boolean };

const ADMIN: Personne = { username: "alex.durand", name: "Alex Durand" };

const FORMATEURS: Personne[] = [
  { username: "sophie.bernard", name: "Sophie Bernard", ecole: "Paris" },
  { username: "martin.leroy", name: "Martin Leroy", ecole: "Lille" },
];

// classe -> élèves. Une élève a un mot de passe temporaire, pour montrer EF-60.
const CLASSES: {
  ecole: (typeof ECOLES)[number];
  name: string;
  eleves: Personne[];
}[] = [
  {
    ecole: "Paris",
    name: "Illustration 1",
    eleves: [
      { username: "lucas.moreau", name: "Lucas Moreau" },
      { username: "lola.petit", name: "Lola Petit" },
      { username: "hugo.lambert", name: "Hugo Lambert" },
      { username: "ines.garcia", name: "Inès Garcia" },
      { username: "jade.mercier", name: "Jade Mercier" },
      { username: "maya.ben", name: "Maya Ben" },
      { username: "theo.fournier", name: "Théo Fournier" },
      { username: "sacha.martin", name: "Sacha Martin" },
      { username: "lea.dubois", name: "Léa Dubois" },
      { username: "nina.roux", name: "Nina Roux", temp: true }, // 10 élèves : le maximum (EF-70)
    ],
  },
  {
    ecole: "Paris",
    name: "Animation 3D 2",
    eleves: [
      { username: "theo.fournier", name: "Théo Fournier" },
      { username: "jade.mercier", name: "Jade Mercier" },
      { username: "lucas.moreau", name: "Lucas Moreau" }, // dans deux classes
    ],
  },
  {
    ecole: "Lille",
    name: "Peinture 1",
    eleves: [
      { username: "emma.blanc", name: "Emma Blanc" },
      { username: "noah.faure", name: "Noah Faure" },
      { username: "chloe.girard", name: "Chloé Girard" },
    ],
  },
];

// --- Heures en Europe/Paris, stockées en UTC (EQ-10) ---

function parisOffsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  return asUtc - at.getTime();
}

/** Le jour d'aujourd'hui (à Paris) + dayOffset, à h:m heure de Paris. */
function paris(dayOffset: number, h: number, m = 0): Date {
  const now = new Date();
  const local = new Date(now.getTime() + parisOffsetMs(now));
  const guess = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + dayOffset, h, m),
  );
  return new Date(guess.getTime() - parisOffsetMs(guess));
}

// --- Fausse signature d'artiste : un trait coloré, différent pour chaque élève ---

const COULEURS = ["#111827", "#dc2626", "#2563eb", "#16a34a", "#9333ea"];

function signature(seed: string): string {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const color = COULEURS[h % COULEURS.length];
  const color2 = COULEURS[(h >> 3) % COULEURS.length];
  const a = 20 + (h % 40);
  const b = 20 + ((h >> 5) % 40);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="120" viewBox="0 0 300 120">` +
    `<path d="M20 80 C 60 ${a}, 100 ${120 - b}, 140 60 S 220 ${a}, 280 70" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="${150 + (h % 100)}" cy="${30 + (h % 50)}" r="8" fill="${color2}"/>` +
    `</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Écoles et matières
  const ecoles = new Map<string, string>();
  for (const name of ECOLES) {
    const e = await db.ecole.upsert({ where: { name }, update: {}, create: { name } });
    ecoles.set(name, e.id);
  }
  const matieres = new Map<string, string>();
  for (const name of MATIERES) {
    const m = await db.matiere.upsert({ where: { name }, update: {}, create: { name } });
    matieres.set(name, m.id);
  }

  // Comptes
  const users = new Map<string, string>();
  async function compte(p: Personne, role: Role) {
    if (users.has(p.username)) return users.get(p.username)!;
    const data = {
      name: p.name,
      role,
      ecoleId: p.ecole ? ecoles.get(p.ecole)! : null,
      mustChangePassword: p.temp ?? false,
      failedLogins: 0, // un compte de démo bloqué est débloqué au prochain lancement
    };
    const u = await db.user.upsert({
      where: { username: p.username },
      update: data,
      create: { ...data, username: p.username, email: `${p.username}@demo.emargeo.fr`, passwordHash },
    });
    users.set(p.username, u.id);
    return u.id;
  }

  await compte(ADMIN, Role.SUPER_ADMIN);
  for (const f of FORMATEURS) await compte(f, Role.FORMATEUR);

  // Classes et inscriptions
  const classes = new Map<string, string>();
  for (const c of CLASSES) {
    const ecoleId = ecoles.get(c.ecole)!;
    const classe = await db.classe.upsert({
      where: { ecoleId_name: { ecoleId, name: c.name } },
      update: {},
      create: { ecoleId, name: c.name },
    });
    classes.set(c.name, classe.id);
    for (const e of c.eleves) {
      const studentId = await compte({ ...e, ecole: c.ecole }, Role.ETUDIANT);
      await db.inscription.upsert({
        where: { classeId_studentId: { classeId: classe.id, studentId } },
        update: {},
        create: { classeId: classe.id, studentId },
      });
    }
  }

  // Séances : identifiant lisible formateur-classe-matiere-date-demijournee (lib/rules/id-seance.ts).
  // `cle` sert seulement à relier les séances aux présences de démonstration ci-dessous.
  type Seance = {
    cle: string;
    title: string;
    matiere: (typeof MATIERES)[number];
    classe: string;
    formateur: string;
    startsAt: Date;
    endsAt: Date;
    closed?: boolean;
  };
  const now = new Date();
  now.setSeconds(0, 0);
  const in3h = new Date(now.getTime() + 3 * 60 * 60 * 1000);

  const SEANCES: Seance[] = [
    // En cours : signable pendant 15 minutes après le lancement (EF-55).
    // Celle de Sophie sert à montrer les 10 camarades en direct.
    { cle: "paris-direct", title: "Into the Spider-Verse — croquis", matiere: "Dessin", classe: "Illustration 1", formateur: "sophie.bernard", startsAt: now, endsAt: in3h },
    { cle: "lille-direct", title: "Nature morte à l'huile", matiere: "Peinture", classe: "Peinture 1", formateur: "martin.leroy", startsAt: now, endsAt: in3h },
    // Passées : appel fait, signatures fermées, présences et points bonus.
    { cle: "paris-hier-matin", title: "Perspective et volumes", matiere: "2D", classe: "Illustration 1", formateur: "sophie.bernard", startsAt: paris(-1, 9), endsAt: paris(-1, 13), closed: true },
    { cle: "paris-hier-aprem", title: "Modélisation low poly", matiere: "3D", classe: "Animation 3D 2", formateur: "sophie.bernard", startsAt: paris(-1, 14), endsAt: paris(-1, 17, 45), closed: true },
    { cle: "lille-hier-matin", title: "Modelage en argile", matiere: "Sculpture", classe: "Peinture 1", formateur: "martin.leroy", startsAt: paris(-1, 9), endsAt: paris(-1, 13), closed: true },
    { cle: "paris-revisions", title: "Révisions", matiere: "Dessin", classe: "Illustration 1", formateur: "sophie.bernard", startsAt: paris(-2, 14), endsAt: paris(-2, 17, 45), closed: true },
    // À venir
    { cle: "paris-demain", title: "Couleur et lumière", matiere: "Peinture", classe: "Illustration 1", formateur: "sophie.bernard", startsAt: paris(1, 9), endsAt: paris(1, 13) },
  ];

  const ids = new Map(SEANCES.map((s) => [s.cle, idSeance(s)]));
  const id = (s: Seance) => ids.get(s.cle)!;

  // Ménage des anciennes séances au format « seed-… ». Les séances de démo plus récentes
  // sont conservées pour que leurs URL restent valides après un redémarrage.
  await db.session.deleteMany({
    where: {
      formateurId: { in: FORMATEURS.map((f) => users.get(f.username)!) },
      AND: [{ id: { startsWith: "seed-" } }, { id: { notIn: [...ids.values()] } }],
    },
  });

  for (const s of SEANCES) {
    const classeId = classes.get(s.classe)!;
    const classe = CLASSES.find((c) => c.name === s.classe)!;
    const data = {
      title: s.title,
      startsAt: s.startsAt,
      endsAt: s.endsAt,
      signaturesClosedAt: s.closed ? new Date(s.startsAt.getTime() + 15 * 60 * 1000) : null,
      matiereId: matieres.get(s.matiere)!,
      classeId,
      ecoleId: ecoles.get(classe.ecole)!, // toujours l'école de la classe
      formateurId: users.get(s.formateur)!,
    };
    await db.session.upsert({ where: { id: id(s) }, update: data, create: { id: id(s), ...data } });
  }

  // Les séances en cours et à venir repartent de zéro à chaque lancement.
  const fraiches = SEANCES.filter((s) => !s.closed).map(id);
  await db.$transaction([
    db.presenceLog.deleteMany({ where: { sessionId: { in: fraiches } } }),
    db.codeAttempt.deleteMany({ where: { sessionId: { in: fraiches } } }),
    db.presence.deleteMany({ where: { sessionId: { in: fraiches } } }),
    db.appel.deleteMany({ where: { sessionId: { in: fraiches } } }),
  ]);

  // Séances passées : appel, présences, une signature réutilisée, une signature
  // faite par le formateur (EF-65), des signatures appréciées (EF-68).
  type Etat = "absent" | "dessin" | "apprecie" | "reutilise" | "formateur";
  const PASSE: Record<string, Record<string, Etat>> = {
    "paris-hier-matin": {
      "lucas.moreau": "apprecie",
      "lola.petit": "apprecie",
      "hugo.lambert": "dessin",
      "ines.garcia": "formateur",
      "nina.roux": "absent",
    },
    "paris-hier-aprem": {
      "theo.fournier": "dessin",
      "jade.mercier": "absent",
      "lucas.moreau": "reutilise",
    },
    "lille-hier-matin": {
      "emma.blanc": "apprecie",
      "noah.faure": "dessin",
      "chloe.girard": "absent",
    },
    "paris-revisions": {
      "lucas.moreau": "dessin",
      "lola.petit": "dessin",
      "hugo.lambert": "apprecie",
      "ines.garcia": "dessin",
      "jade.mercier": "dessin",
      "maya.ben": "apprecie",
      "theo.fournier": "absent",
      "nina.roux": "dessin",
      "sacha.martin": "dessin",
      "lea.dubois": "apprecie",
    },
  };

  for (const s of SEANCES.filter((x) => x.closed)) {
    // Appel terminé : un inscrit sans état prévu est absent, comme après terminerAppel.
    const inscrits = CLASSES.find((c) => c.name === s.classe)!.eleves.map((e) => e.username);
    const etats: Record<string, Etat> = Object.fromEntries(inscrits.map((u) => [u, "absent" as Etat]));
    Object.assign(etats, PASSE[s.cle]);
    const sessionId = id(s);
    const signedAt = new Date(s.startsAt.getTime() + 5 * 60 * 1000);
    const formateurId = users.get(s.formateur)!;

    for (const [username, etat] of Object.entries(etats)) {
      const studentId = users.get(username)!;
      const key = { sessionId_studentId: { sessionId, studentId } };
      await db.appel.upsert({
        where: key,
        update: { present: etat !== "absent" },
        create: { sessionId, studentId, present: etat !== "absent" },
      });
      if (etat === "absent") continue; // un absent n'a pas de ligne Presence (EF-59)

      const data = {
        signature: signature(etat === "reutilise" ? `${username}-paris-hier-matin` : `${username}-${s.cle}`),
        signedAt,
        reused: etat === "reutilise",
        appreciatedAt: etat === "apprecie" ? new Date(s.endsAt.getTime() - 30 * 60 * 1000) : null,
        removedAt: null,
        removedReason: null,
      };
      await db.presence.upsert({ where: key, update: data, create: { sessionId, studentId, ...data } });

      const reason = etat === "formateur" ? "Téléphone en panne" : null;
      const actorId = etat === "formateur" ? formateurId : studentId;
      const log = await db.presenceLog.findFirst({ where: { sessionId, studentId, action: "SIGNE" } });
      if (!log) {
        await db.presenceLog.create({
          data: { sessionId, studentId, action: "SIGNE", actorId, reason, at: signedAt },
        });
      }
    }
  }

  console.log(
    `Seed terminé : ${ECOLES.length} écoles, ${MATIERES.length} matières, ${users.size} comptes, ` +
      `${CLASSES.length} classes, ${SEANCES.length} séances. Mot de passe : ${DEMO_PASSWORD}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
