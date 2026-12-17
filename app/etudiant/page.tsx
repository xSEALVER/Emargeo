import Link from "next/link";
import { ScanQrCode } from "lucide-react";
import { CadreEtudiant, grosBouton } from "@/components/etudiant/CadreEtudiant";
import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";
import { cn } from "cn";

// Provisoire : l'emploi du temps de la semaine (EF-72) viendra ici.
export default async function StudentPage() {
  const user = await requireRole("ETUDIANT");

  return (
    <CadreEtudiant titre={`Bonjour ${user.name}`}>
      <Link href="/etudiant/scan" className={cn(grosBouton, "h-24 text-2xl")}>
        <ScanQrCode className="size-9" /> Scanner le QR code
      </Link>
      <LogoutButton />
    </CadreEtudiant>
  );
}
