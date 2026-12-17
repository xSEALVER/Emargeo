// Page de signature (EF-24 à EF-27, EF-62, EF-66, EF-67).
// Inaccessible sans code accepté depuis moins de 3 minutes (EF-24). Server Component :
// elle sait déjà, sans route, si l'étudiant a une signature à réutiliser (contrat, section 5).
import { CadreEtudiant, MessageBloquant } from "@/components/etudiant/CadreEtudiant";
import { EcranSignature } from "@/components/etudiant/EcranSignature";
import { requireRole } from "@/lib/auth/access";
import { messageEtudiant } from "@/lib/services/erreurs";
import { bilanEtudiant, derniereSignatureDessinee, limiteSignature } from "@/lib/services/signature";

export default async function SignaturePage({ params }: { params: Promise<{ sessionId: string }> }) {
  const user = await requireRole("ETUDIANT");
  const { sessionId } = await params;
  const now = new Date();

  const { seance, probleme } = await bilanEtudiant(sessionId, user.id, now);
  if (!seance || probleme) {
    return (
      <CadreEtudiant titre="Signer ma présence">
        <MessageBloquant message={messageEtudiant(probleme ?? "SEANCE_INCONNUE")} />
      </CadreEtudiant>
    );
  }

  const limite = await limiteSignature(seance.id, user.id, now);
  if (!limite) {
    return (
      <CadreEtudiant titre="Signer ma présence">
        <MessageBloquant message={messageEtudiant("CODE_NON_VALIDE")} />
      </CadreEtudiant>
    );
  }

  const derniere = await derniereSignatureDessinee(user.id);

  return (
    <CadreEtudiant titre="Signe ta présence">
      <p className="text-lg text-muted-foreground">
        {seance.title} · {seance.matiere} · {seance.formateur}
      </p>
      <EcranSignature
        sessionId={seance.id}
        signerAvant={limite.toISOString()}
        heureServeur={now.toISOString()}
        derniereSignature={derniere}
      />
    </CadreEtudiant>
  );
}
