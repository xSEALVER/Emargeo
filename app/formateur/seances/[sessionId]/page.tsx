// Écran projeté d'une séance (EF-11, EF-12, EF-58) : liste d'appel, QR code et 6 cases du code.
// Les camarades (EF-71) se promènent en bas pour chaque élève présent.
// Réservé au formateur propriétaire de la séance (EF-03, EF-44) : l'écran montre le QR code.
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { EcranSeance } from "@/components/formateur/EcranSeance";
import { QrCodeSeance } from "@/components/formateur/QrCodeSeance";
import { Logo } from "@/components/Logo";
import { requireRole } from "@/lib/auth/access";
import { findOwnedSession } from "@/lib/auth/seances";
import { heureParis, jourParis } from "@/lib/dates";
import { db } from "@/lib/db";
import { createToken } from "@/lib/qr-token";
import { appelModifiable } from "@/lib/rules/appel";
import { listeAppel } from "@/lib/services/presences";

export default async function SeancePage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const user = await requireRole("FORMATEUR");
  // Séance d'un autre formateur : même réponse qu'une séance inconnue.
  if (!(await findOwnedSession(sessionId, user.id))) notFound();

  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      signaturesClosedAt: true,
      matiere: { select: { name: true } },
      classe: { select: { name: true } },
    },
  });
  if (!session) notFound();
  const liste = await listeAppel(session.id);

  // URL du QR code (contrat, section 3), construite sur l'adresse de la requête.
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocole = h.get("x-forwarded-proto") ?? "http";
  const url = `${protocole}://${hote}/etudiant/seances/${session.id}/code?token=${createToken(session.id)}`;

  return (
    <main className="relative flex min-h-dvh flex-col items-center gap-6 px-4 pt-5 pb-40 sm:px-6 lg:pt-6">
      {/* Petit écran : le logo est au-dessus du titre. Grand écran (projeté) : dans le coin, le titre reste centré. */}
      <Logo className="self-start text-2xl lg:absolute lg:top-5 lg:left-6" />
      <header className="w-full text-center lg:px-40">
        <h1 className="text-2xl font-bold text-balance sm:text-3xl">{session.title}</h1>
        <p className="text-base text-balance text-muted-foreground sm:text-lg">
          {session.matiere.name} · {session.classe.name} · {jourParis(session.startsAt)},{" "}
          {heureParis(session.startsAt)} – {heureParis(session.endsAt)}
        </p>
      </header>

      <EcranSeance
        sessionId={session.id}
        listeInitiale={liste}
        modifiable={appelModifiable(session, new Date())}
        qr={<QrCodeSeance url={url} />}
      />
    </main>
  );
}
