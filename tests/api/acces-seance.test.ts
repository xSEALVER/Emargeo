import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { createUser } from "../support/users";
import { creerSeance, TEST_QR_SECRET } from "../support/seance";

// La connexion vient de ce faux auth() : chaque test choisit qui est connecté.
const connecte = vi.hoisted(() => ({ id: null as string | null }));
vi.mock("@/lib/auth/auth", () => ({
  auth: async () => (connecte.id ? { user: { id: connecte.id } } : null),
}));

const { marquerEleve, tousPresents, finirAppel } = await import("@/app/formateur/seances/[sessionId]/actions");
const { GET: live } = await import("@/app/api/sessions/[sessionId]/live/route");
const { default: SeancePage } = await import("@/app/formateur/seances/[sessionId]/page");
const { creerSeanceAction } = await import("@/app/formateur/seances/actions");

beforeAll(() => {
  process.env.QR_SECRET ??= TEST_QR_SECRET;
});
beforeEach(() => {
  connecte.id = null;
});

const redirection = { digest: expect.stringContaining("NEXT_REDIRECT") };
const introuvable = { digest: expect.stringContaining("NEXT_HTTP_ERROR_FALLBACK;404") };

async function appelDe(sessionId: string) {
  return db.appel.findMany({ where: { sessionId } });
}

function ouvrirLive(sessionId: string) {
  const arret = new AbortController();
  const reponse = live(new Request(`http://localhost/api/sessions/${sessionId}/live`, { signal: arret.signal }), {
    params: Promise.resolve({ sessionId }),
  });
  return { reponse, arret };
}

describe("EF-03, EF-44 : appel de la séance, réservé au formateur propriétaire", () => {
  it("un élève ne peut ni se marquer présent, ni marquer tout le monde, ni finir l'appel", async () => {
    const { eleve, seance } = await creerSeance(db, new Date());
    connecte.id = eleve.id;

    await expect(marquerEleve(seance.id, eleve.id, true)).rejects.toMatchObject(redirection);
    await expect(tousPresents(seance.id)).rejects.toMatchObject(redirection);
    await expect(finirAppel(seance.id)).rejects.toMatchObject(redirection);
    expect(await appelDe(seance.id)).toEqual([]);
  });

  it("un autre formateur est refusé, le propriétaire peut faire l'appel", async () => {
    const { formateur, eleve, seance } = await creerSeance(db, new Date());
    const autre = await createUser(db, "FORMATEUR", { ecoleId: formateur.ecoleId! });

    connecte.id = autre.id;
    expect(await marquerEleve(seance.id, eleve.id, true)).toMatchObject({ ok: false });
    expect(await tousPresents(seance.id)).toMatchObject({ ok: false });
    expect(await appelDe(seance.id)).toEqual([]);

    connecte.id = formateur.id;
    expect(await marquerEleve(seance.id, eleve.id, true)).toMatchObject({ ok: true });
    expect(await appelDe(seance.id)).toMatchObject([{ studentId: eleve.id, present: true }]);
  });
});

describe("EF-03, EF-10 : création d'une séance, réservée au formateur", () => {
  it("un élève est redirigé et aucune séance n'est créée", async () => {
    const { eleve, seance } = await creerSeance(db, new Date());
    connecte.id = eleve.id;
    const form = new FormData();
    for (const [k, v] of Object.entries({ titre: "Pirate", classeId: seance.classeId, matiereId: seance.matiereId })) {
      form.set(k, v);
    }
    form.set("debut", "00:00");
    form.set("fin", "23:59");

    await expect(creerSeanceAction(null, form)).rejects.toMatchObject(redirection);
    expect(await db.session.count({ where: { title: "Pirate", classeId: seance.classeId } })).toBe(0);
  });
});

describe("EF-03, EF-44 : écran projeté (QR code), réservé au formateur propriétaire", () => {
  it("un élève est redirigé, un autre formateur reçoit une page introuvable", async () => {
    const { formateur, eleve, seance } = await creerSeance(db, new Date());
    const params = Promise.resolve({ sessionId: seance.id });

    connecte.id = eleve.id;
    await expect(SeancePage({ params })).rejects.toMatchObject(redirection);

    connecte.id = (await createUser(db, "FORMATEUR", { ecoleId: formateur.ecoleId! })).id;
    await expect(SeancePage({ params })).rejects.toMatchObject(introuvable);
  });
});

describe("EF-03, EF-44 : flux du code en direct, réservé au formateur propriétaire", () => {
  it("non connecté 401, élève 403, autre formateur 403, séance inconnue 404, propriétaire 200", async () => {
    const { formateur, eleve, seance } = await creerSeance(db, new Date());
    const statut = async (sessionId: string) => {
      const { reponse, arret } = ouvrirLive(sessionId);
      const r = await reponse;
      arret.abort();
      return r.status;
    };

    expect(await statut(seance.id)).toBe(401);
    connecte.id = eleve.id;
    expect(await statut(seance.id)).toBe(403);
    connecte.id = (await createUser(db, "FORMATEUR", { ecoleId: formateur.ecoleId! })).id;
    expect(await statut(seance.id)).toBe(403);
    expect(await statut("inconnue")).toBe(404);
    connecte.id = formateur.id;
    expect(await statut(seance.id)).toBe(200);
  });
});
