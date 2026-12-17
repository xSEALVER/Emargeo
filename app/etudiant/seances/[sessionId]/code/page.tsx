// Page du code, ouverte par le QR code (EF-20, EF-21, EF-29) : /etudiant/seances/<id>/code?token=...
// Les refus définitifs s'affichent tout de suite. Les autres (appel pas encore fait, séance pas commencée)
// laissent le formulaire : la situation peut changer pendant que l'élève attend, et le serveur recontrôle tout.
import { CadreEtudiant, MessageBloquant } from "@/components/etudiant/CadreEtudiant";
import { SaisieCode } from "@/components/etudiant/SaisieCode";
import { requireRole } from "@/lib/auth/access";
import { heureParis } from "@/lib/dates";
import { verifyToken } from "@/lib/qr-token";
import { messageEtudiant, type CodeErreurEtudiant } from "@/lib/services/erreurs";
import { bilanEtudiant } from "@/lib/services/signature";

const EN_ATTENTE: CodeErreurEtudiant[] = ["APPEL_NON_FAIT", "ELEVE_ABSENT", "PAS_COMMENCEE"];

export default async function CodePage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const user = await requireRole("ETUDIANT");
  const { sessionId } = await params;
  const { token } = await searchParams;

  const { seance, probleme } = await bilanEtudiant(sessionId, user.id, new Date());
  if (!seance || (probleme && !EN_ATTENTE.includes(probleme))) {
    return (
      <CadreEtudiant titre="Signer ma présence">
        <MessageBloquant
          message={messageEtudiant(probleme ?? "SEANCE_INCONNUE")}
          rescanner={probleme === "SEANCE_INCONNUE"}
        />
      </CadreEtudiant>
    );
  }

  if (typeof token !== "string" || !verifyToken(seance.id, token)) {
    return (
      <CadreEtudiant titre="Signer ma présence">
        <MessageBloquant message={messageEtudiant("QR_INVALIDE")} />
      </CadreEtudiant>
    );
  }

  return (
    <CadreEtudiant titre="Signer ma présence">
      <p className="text-lg text-muted-foreground">
        {seance.title} · {seance.matiere} · {seance.formateur}, à {heureParis(seance.startsAt)}
      </p>
      {probleme && (
        <p role="status" className="rounded-xl border-2 border-border bg-card px-4 py-3 text-lg">
          {messageEtudiant(probleme)}
        </p>
      )}
      <SaisieCode sessionId={seance.id} token={token} />
    </CadreEtudiant>
  );
}
