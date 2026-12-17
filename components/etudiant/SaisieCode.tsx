"use client";

// Saisie du code à 6 chiffres (EF-21, EF-22, EF-23). Le serveur décide : l'écran ne fait qu'afficher.
// Bon code : écran vert, puis page de signature. Mauvais code : animation de refus et message d'EF-22.
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { cn } from "cn";
import { grosBouton } from "./CadreEtudiant";

type Etat = { etape: "saisie" | "envoi" | "vert" } | { etape: "refus"; message: string; essai: number };

export function SaisieCode({ sessionId, token }: { sessionId: string; token: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>({ etape: "saisie" });
  const essais = useRef(0);
  const champ = useRef<HTMLInputElement>(null);

  async function envoyer(valeur: string) {
    if (etat.etape === "envoi" || etat.etape === "vert") return;
    setEtat({ etape: "envoi" });
    let message = "Pas de connexion au serveur. Vérifie ton réseau et réessaie.";
    try {
      const r = await fetch("/api/presences/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, token, code: valeur }),
      });
      if (r.ok) {
        setEtat({ etape: "vert" });
        setTimeout(() => router.push(`/etudiant/seances/${encodeURIComponent(sessionId)}/signature`), 1200);
        return;
      }
      const corps = (await r.json().catch(() => null)) as { message?: string } | null;
      message = corps?.message ?? "Une erreur est survenue. Réessaie.";
    } catch {
      // message réseau ci-dessus
    }
    essais.current += 1;
    setCode("");
    setEtat({ etape: "refus", message, essai: essais.current });
    champ.current?.focus();
  }

  function onChange(v: string) {
    const chiffres = v.replace(/\D/g, "").slice(0, 6);
    setCode(chiffres);
    if (etat.etape === "refus") setEtat({ etape: "saisie" });
    if (chiffres.length === 6) void envoyer(chiffres);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (code.length === 6) void envoyer(code);
  }

  if (etat.etape === "vert") {
    return (
      <div
        role="status"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-green-700 p-6 text-center text-white motion-safe:animate-in motion-safe:fade-in"
      >
        <CircleCheck className="size-28" strokeWidth={1.5} />
        <p className="text-4xl font-bold">Bon code !</p>
        <p className="text-xl">Maintenant, signe.</p>
      </div>
    );
  }

  const refus = etat.etape === "refus";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label htmlFor="code" className="text-lg">
        Tape le code à 6 chiffres affiché sous le QR code.
      </label>
      <input
        key={refus ? etat.essai : "saisie"}
        ref={champ}
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        autoFocus
        value={code}
        onChange={(e) => onChange(e.target.value)}
        disabled={etat.etape === "envoi"}
        aria-invalid={refus}
        aria-describedby={refus ? "code-erreur" : undefined}
        placeholder="______"
        className={cn(
          "h-20 w-full rounded-xl border-4 border-foreground bg-card text-center font-mono text-5xl font-bold tracking-[0.3em] tabular-nums outline-none placeholder:text-muted-foreground/40 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-60",
          refus && "border-destructive motion-safe:animate-refus",
        )}
      />
      {refus && (
        <p id="code-erreur" role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-3 text-lg text-destructive">
          {etat.message}
        </p>
      )}
      <button type="submit" className={grosBouton} disabled={code.length !== 6 || etat.etape === "envoi"}>
        {etat.etape === "envoi" ? "Vérification..." : "Valider"}
      </button>
    </form>
  );
}
