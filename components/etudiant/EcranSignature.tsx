"use client";

// Écran de signature (EF-24 à EF-27, EF-62, EF-66, EF-67).
// Le compte à rebours est indicatif : seule l'heure du serveur compte (EF-25).
// Le message de fin ne s'affiche qu'après la réponse 201 du serveur, jamais avant (EF-62).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, ScanQrCode } from "lucide-react";
import { grosBouton, grosBoutonSecondaire } from "./CadreEtudiant";
import { ZoneSignature, type ZoneSignatureApi } from "./ZoneSignature";

// Après ces refus, signer à nouveau ici ne servira à rien : on propose de rescanner.
const SANS_ISSUE = new Set(["CODE_NON_VALIDE", "TROP_TARD", "SIGNATURES_FERMEES", "ELEVE_ABSENT", "DEJA_SIGNE"]);

type Etat =
  | { etape: "dessin" | "envoi" }
  | { etape: "erreur"; message: string; sansIssue: boolean }
  | { etape: "fini"; heure: string };

const heure = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

export function EcranSignature({
  sessionId,
  signerAvant,
  heureServeur,
  derniereSignature,
}: {
  sessionId: string;
  signerAvant: string;
  heureServeur: string;
  derniereSignature: string | null;
}) {
  const zone = useRef<ZoneSignatureApi>(null);
  const [etat, setEtat] = useState<Etat>({ etape: "dessin" });
  const [restantMs, setRestantMs] = useState<number | null>(null);

  // Décalage entre l'horloge du téléphone et celle du serveur, mesuré à l'arrivée sur la page.
  useEffect(() => {
    const decalage = Date.parse(heureServeur) - Date.now();
    const limite = Date.parse(signerAvant);
    const tic = () => setRestantMs(Math.max(0, limite - (Date.now() + decalage)));
    tic();
    const t = setInterval(tic, 250);
    return () => clearInterval(t);
  }, [heureServeur, signerAvant]);

  async function envoyer(corps: { signature: string } | { reutiliser: true }) {
    setEtat({ etape: "envoi" });
    try {
      const r = await fetch("/api/presences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, ...corps }),
      });
      const reponse = (await r.json().catch(() => null)) as
        | { signedAt?: string; erreur?: string; message?: string }
        | null;
      if (r.status === 201 && reponse?.signedAt) {
        setEtat({ etape: "fini", heure: heure.format(new Date(reponse.signedAt)) });
        return;
      }
      setEtat({
        etape: "erreur",
        message: reponse?.message ?? "Une erreur est survenue. Réessaie.",
        sansIssue: SANS_ISSUE.has(reponse?.erreur ?? ""),
      });
    } catch {
      setEtat({ etape: "erreur", message: "Pas de connexion au serveur. Vérifie ton réseau et réessaie.", sansIssue: false });
    }
  }

  function envoyerDessin() {
    const image = zone.current?.exporter();
    if (!image) {
      setEtat({ etape: "erreur", message: "Ta signature est vide. Dessine-la avant d'envoyer.", sansIssue: false });
      return;
    }
    void envoyer({ signature: image });
  }

  if (etat.etape === "fini") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-2xl border-4 border-green-700 bg-card px-5 py-8 text-center">
        <CircleCheck className="size-20 text-green-700" strokeWidth={1.5} />
        <p className="text-2xl font-bold">Ta présence est enregistrée. Tu peux suivre ton cours.</p>
        <p className="font-mono text-lg text-muted-foreground">Signé à {etat.heure}</p>
        <Link href="/etudiant" className={grosBoutonSecondaire}>
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  const envoi = etat.etape === "envoi";
  const bloque = envoi || (etat.etape === "erreur" && etat.sansIssue);
  const secondes = restantMs === null ? null : Math.ceil(restantMs / 1000);

  return (
    <div className="flex flex-col gap-5">
      <p className="font-mono text-lg tabular-nums" aria-live="off">
        {secondes === null
          ? " "
          : secondes > 0
            ? `Temps pour signer : ${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, "0")}`
            : "Le temps pour signer est écoulé."}
      </p>

      <ZoneSignature
        ref={zone}
        desactivee={bloque}
        onModifie={() => etat.etape === "erreur" && !etat.sansIssue && setEtat({ etape: "dessin" })}
      />

      {etat.etape === "erreur" && (
        <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-3 text-lg text-destructive">
          {etat.message}
        </p>
      )}

      {etat.etape === "erreur" && etat.sansIssue ? (
        <Link href="/etudiant/scan" className={grosBouton}>
          <ScanQrCode /> Scanner à nouveau
        </Link>
      ) : (
        <button type="button" className={grosBouton} disabled={bloque} onClick={envoyerDessin}>
          {envoi ? "Envoi..." : "Envoyer ma signature"}
        </button>
      )}

      {derniereSignature && !(etat.etape === "erreur" && etat.sansIssue) && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-4">
          <p className="text-base font-medium">Ou reprends ta dernière signature :</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- image en data URL, rien à optimiser */}
          <img src={derniereSignature} alt="Ta dernière signature" className="aspect-[5/3] w-full rounded-xl bg-background object-contain" />
          <button type="button" className={grosBoutonSecondaire} disabled={bloque} onClick={() => void envoyer({ reutiliser: true })}>
            Réutiliser ma signature
          </button>
          <p className="text-sm text-muted-foreground">
            Seul un nouveau dessin peut te faire gagner un point bonus si ton formateur l&apos;apprécie.
          </p>
        </div>
      )}
    </div>
  );
}
