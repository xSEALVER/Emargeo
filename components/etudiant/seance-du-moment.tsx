// Carte noire en haut de l'accueil : la séance du moment et le gros bouton « Scanner » (EQ-01).
// Quand l'élève peut signer, elle s'illumine avec le liseré aurore. Le parcours qui suit
// (scan, code, signature) est celui de app/etudiant/scan et app/etudiant/seances.
import { cn } from "cn";
import { heureParis, jourParis } from "@/lib/dates";
import type { SeanceEdt } from "@/lib/services/emploi-du-temps";
import { BoutonScanner } from "./bouton-scanner";

/** La séance à mettre en avant : celle où l'on peut signer, sinon celle en cours, sinon la prochaine. */
export function seanceDuMoment(seances: SeanceEdt[], now: Date): SeanceEdt | null {
  return (
    seances.find((s) => s.signatureOuverte) ??
    seances.find((s) => s.etat === "en-cours") ??
    seances.find((s) => s.etat === "a-venir" && s.debut > now) ??
    null
  );
}

export function SeanceDuMoment({ seance }: { seance: SeanceEdt | null }) {
  const enCours = seance?.etat === "en-cours";

  return (
    <section
      aria-labelledby="titre-moment"
      className={cn(
        "flex flex-col gap-5 rounded-2xl bg-foreground p-6 text-background sm:flex-row sm:items-center sm:justify-between",
        seance?.signatureOuverte && "lisere-aurore",
      )}
    >
      <div className="flex flex-col gap-1">
        <p id="titre-moment" className="text-sm font-medium tracking-wide uppercase opacity-70">
          {!seance ? "Séance du moment" : enCours ? "Séance en cours" : "Prochaine séance"}
        </p>
        {seance ? (
          <>
            <h2 className="text-2xl font-bold">{seance.matiere}</h2>
            <p className="font-mono text-base tabular-nums opacity-90">
              {enCours ? "" : `${jourParis(seance.debut)}, `}
              {heureParis(seance.debut)} – {heureParis(seance.fin)}
            </p>
            <p className="opacity-70">
              {seance.formateur} · {seance.classe}
            </p>
          </>
        ) : (
          <h2 className="text-2xl font-bold">Pas de cours à venir cette semaine</h2>
        )}
        {seance?.signatureOuverte && <p className="mt-1 font-semibold">Ton formateur t&apos;a marqué présent : tu peux signer.</p>}
        {enCours && !seance.signatureOuverte && (
          <p className="mt-1 opacity-70">La carte s&apos;illumine quand ton formateur te marque présent.</p>
        )}
      </div>

      {enCours ? (
        <BoutonScanner
          href="/etudiant/scan"
          className="inline-flex h-14 shrink-0 items-center justify-center gap-3 rounded-xl bg-background px-6 text-lg font-bold text-foreground transition-transform hover:scale-[1.02] focus-visible:ring-4 focus-visible:ring-background/50 focus-visible:outline-none active:scale-[0.98]"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
            <rect x="7" y="7" width="4" height="4" />
            <rect x="13" y="13" width="4" height="4" />
            <path d="M13 7h4v2M7 15v2h2" />
          </svg>
          Scanner le QR code
        </BoutonScanner>
      ) : (
        <span className="inline-flex h-14 shrink-0 items-center justify-center rounded-xl border-2 border-background/30 px-6 text-lg font-semibold opacity-60">
          Scanner le QR code
        </span>
      )}
    </section>
  );
}
