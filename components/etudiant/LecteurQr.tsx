"use client";

// Lecteur de QR code (EF-20). N'ouvre que la page du code d'Emargeo, sur ce site :
// un autre QR code affiche un message, jamais une adresse inconnue (EF-29).
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { IDetectedBarcode, IScannerError } from "@yudiel/react-qr-scanner";
import { cheminDepuisQr } from "@/lib/qr-lien";

// La caméra n'existe que dans le navigateur.
const Scanner = dynamic(() => import("@yudiel/react-qr-scanner").then((m) => m.Scanner), {
  ssr: false,
  loading: () => <Attente texte="Ouverture de la caméra..." />,
});

function Attente({ texte }: { texte: string }) {
  return (
    <div className="flex aspect-square w-full items-center justify-center rounded-2xl border-2 border-foreground bg-card p-6 text-center text-muted-foreground">
      {texte}
    </div>
  );
}

function messageCamera(e: IScannerError): string {
  if (e.kind === "insecure-context" || !window.isSecureContext) {
    return "La caméra a besoin d'une adresse sécurisée (https). Demande à ton formateur l'adresse du site.";
  }
  if (e.kind === "permission-denied" || e.kind === "security") {
    return "L'accès à la caméra est refusé. Autorise la caméra pour ce site dans les réglages du navigateur, puis recharge la page.";
  }
  if (e.kind === "no-camera") return "Aucune caméra trouvée sur cet appareil.";
  if (e.kind === "unsupported") return "Ce navigateur ne sait pas lire les QR codes. Essaie avec Chrome ou Safari à jour.";
  return "La caméra ne démarre pas. Ferme les autres applis qui l'utilisent, puis recharge la page.";
}

export function LecteurQr() {
  const router = useRouter();
  const [erreurCamera, setErreurCamera] = useState<string | null>(null);
  const [qrInconnu, setQrInconnu] = useState(false);
  const [ouverture, setOuverture] = useState(false);

  function onScan(codes: IDetectedBarcode[]) {
    if (ouverture) return;
    for (const c of codes) {
      const chemin = cheminDepuisQr(c.rawValue, window.location.origin);
      if (chemin) {
        setOuverture(true);
        router.push(chemin);
        return;
      }
    }
    setQrInconnu(true);
  }

  if (erreurCamera) {
    return (
      <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-4 text-lg text-destructive">
        {erreurCamera}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {ouverture ? (
        <Attente texte="QR code reconnu, ouverture..." />
      ) : (
        <div className="aspect-square w-full overflow-hidden rounded-2xl border-2 border-foreground bg-card">
          <Scanner
            onScan={onScan}
            onError={(e) => setErreurCamera(messageCamera(e))}
            formats={["qr_code"]}
            constraints={{ facingMode: "environment" }}
            sound={false}
            allowMultiple
            scanDelay={1500}
          />
        </div>
      )}
      <p aria-live="polite" className={qrInconnu ? "text-lg text-destructive" : "text-lg text-muted-foreground"}>
        {qrInconnu
          ? "Ce QR code n'est pas celui d'une séance Emargeo. Vise le QR code affiché par ton formateur."
          : "Vise le QR code affiché au tableau."}
      </p>
    </div>
  );
}
