// Écran projeté d'une séance (EF-11, EF-12).
// Première version : QR code et 6 cases du code. L'appel glissant (EF-58) et
// les camarades (EF-71) viendront s'ajouter à côté et en bas.
//
// TODO (EF-44) : réserver au formateur propriétaire quand lib/auth (Eric) sera livré.
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CodeProjete } from "@/components/formateur/CodeProjete";
import { QrCodeSeance } from "@/components/formateur/QrCodeSeance";
import { Logo } from "@/components/Logo";
import { heureParis, jourParis } from "@/lib/dates";
import { db } from "@/lib/db";
import { createToken } from "@/lib/qr-token";

export default async function SeancePage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;

  const session = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      matiere: { select: { name: true } },
      classe: { select: { name: true } },
    },
  });
  if (!session) notFound();

  // URL du QR code (contrat, section 3), construite sur l'adresse de la requête.
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocole = h.get("x-forwarded-proto") ?? "http";
  const url = `${protocole}://${hote}/etudiant/seances/${session.id}/code?token=${createToken(session.id)}`;

  return (
    <main className="relative flex min-h-dvh flex-col items-center gap-6 p-6">
      <Logo className="absolute top-5 left-6 text-2xl" />
      <header className="text-center">
        <h1 className="text-3xl font-bold">{session.title}</h1>
        <p className="text-lg text-muted-foreground">
          {session.matiere.name} · {session.classe.name} · {jourParis(session.startsAt)},{" "}
          {heureParis(session.startsAt)} – {heureParis(session.endsAt)}
        </p>
      </header>

      <section className="flex w-full max-w-[min(70vh,36rem)] flex-col items-center gap-6">
        <QrCodeSeance url={url} />
        {/* Provisoire : l'appel n'existe pas encore, le bouton est donc actif. */}
        <CodeProjete sessionId={session.id} appelTermine />
      </section>
    </main>
  );
}
