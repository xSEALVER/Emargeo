// Scanner le QR code de la séance (EF-20).
import { CadreEtudiant } from "@/components/etudiant/CadreEtudiant";
import { LecteurQr } from "@/components/etudiant/LecteurQr";
import { requireRole } from "@/lib/auth/access";

export default async function ScanPage() {
  await requireRole("ETUDIANT");
  return (
    <CadreEtudiant titre="Scanner le QR code">
      <LecteurQr />
    </CadreEtudiant>
  );
}
