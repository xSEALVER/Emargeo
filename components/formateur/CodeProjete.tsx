"use client";

// Les 6 cases du code sous le QR code (EF-12).
// Vides pendant l'appel ; remplies après un clic sur « Afficher le code », qui termine l'appel.
// Le code arrive par le flux SSE ; l'écran le cache tant que `affiche` est faux.
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Code = { code: string; expireLe: string };

export function CodeProjete({
  sessionId,
  affiche,
  peutAfficher,
  onAfficher,
}: {
  sessionId: string;
  affiche: boolean;
  peutAfficher: boolean;
  onAfficher: () => void;
}) {
  const [code, setCode] = useState<Code | null>(null);
  const [maintenant, setMaintenant] = useState(0);

  useEffect(() => {
    const source = new EventSource(`/api/sessions/${sessionId}/live`);
    source.addEventListener("code", (e) => setCode(JSON.parse((e as MessageEvent<string>).data)));
    return () => source.close();
  }, [sessionId]);

  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const chiffres = affiche && code ? code.code.split("") : Array<string>(6).fill("");
  const restantMs = code && maintenant ? Math.max(0, Date.parse(code.expireLe) - maintenant) : 0;
  const secondes = Math.ceil(restantMs / 1000);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex gap-3" aria-label={affiche ? "Code à saisir" : "Code pas encore affiché"}>
        {chiffres.map((c, i) => (
          <div
            key={i}
            className="flex aspect-[3/4] w-[clamp(3rem,7vw,6rem)] items-center justify-center rounded-xl border-4 border-foreground bg-card font-mono text-[clamp(2.5rem,6vw,5rem)] font-bold tabular-nums text-foreground"
          >
            {c}
          </div>
        ))}
      </div>

      {affiche ? (
        <div className="flex w-full max-w-md flex-col items-center gap-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground transition-[width] duration-200 ease-linear"
              style={{ width: `${(restantMs / 35_000) * 100}%` }}
            />
          </div>
          <p className="font-mono text-lg text-muted-foreground tabular-nums">Nouveau code dans {secondes} s</p>
        </div>
      ) : (
        <Button size="lg" className="h-12 px-6 text-lg" disabled={!peutAfficher} onClick={onAfficher}>
          Afficher le code
        </Button>
      )}
    </div>
  );
}
