"use client";

// Zone de signature d'artiste (EF-66) : 5 ronds de couleur (noir par défaut), une gomme,
// une flèche retour qui annule le dernier trait, et « Effacer ». Tout se passe dans le navigateur :
// la route ne reçoit que l'image finale, un PNG à fond transparent.
//
// Chaque trait est gardé (couleur, épaisseur, points) pour pouvoir annuler le dernier et tout redessiner,
// gomme comprise. Les coordonnées sont rapportées à la largeur de la zone : un changement de taille
// (rotation du téléphone) ne déforme pas le dessin.
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from "react";
import { Eraser, Trash2, Undo2 } from "lucide-react";
import { SIGNATURE_TAILLE_MAX } from "@/lib/rules/durees";
import { cn } from "cn";

const COULEURS = [
  { nom: "Noir", valeur: "#1C1A17" },
  { nom: "Rouge", valeur: "#D62828" },
  { nom: "Bleu", valeur: "#1D4ED8" },
  { nom: "Vert", valeur: "#15803D" },
  { nom: "Violet", valeur: "#7E22CE" },
] as const;

const EPAISSEUR_CRAYON = 0.012; // part de la largeur
const EPAISSEUR_GOMME = 0.06;
const RAPPORT = 3 / 5; // hauteur / largeur
const DENSITE_MAX = 2; // au-delà, l'image pèse plus lourd sans être plus belle

type Trait = { couleur: string | null; epaisseur: number; points: [number, number][] }; // couleur null : gomme

export type ZoneSignatureApi = {
  /** L'image en data URL PNG, ou null si la zone est vide. */
  exporter(): string | null;
};

function dessinerTrait(ctx: CanvasRenderingContext2D, t: Trait, largeur: number) {
  ctx.globalCompositeOperation = t.couleur ? "source-over" : "destination-out";
  ctx.strokeStyle = t.couleur ?? "#000";
  ctx.fillStyle = t.couleur ?? "#000";
  ctx.lineWidth = t.epaisseur * largeur;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const [x0, y0] = t.points[0];
  if (t.points.length === 1) {
    ctx.beginPath();
    ctx.arc(x0 * largeur, y0 * largeur, (t.epaisseur * largeur) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x0 * largeur, y0 * largeur);
  // Courbes passant par le milieu de chaque segment : un trait lisse, sans angles.
  for (let i = 1; i < t.points.length - 1; i++) {
    const [x, y] = t.points[i];
    const [nx, ny] = t.points[i + 1];
    ctx.quadraticCurveTo(x * largeur, y * largeur, ((x + nx) / 2) * largeur, ((y + ny) / 2) * largeur);
  }
  const [xn, yn] = t.points[t.points.length - 1];
  ctx.lineTo(xn * largeur, yn * largeur);
  ctx.stroke();
}

function toutDessiner(canvas: HTMLCanvasElement, traits: Trait[], densite: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  const largeur = canvas.width / densite;
  for (const t of traits) dessinerTrait(ctx, t, largeur);
  ctx.globalCompositeOperation = "source-over";
}

function estVide(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext("2d");
  if (!ctx) return true;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) return false;
  return true;
}

export function ZoneSignature({
  ref,
  desactivee = false,
  onModifie,
}: {
  ref?: Ref<ZoneSignatureApi>;
  desactivee?: boolean;
  onModifie?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const traits = useRef<Trait[]>([]);
  const enCours = useRef<Trait | null>(null);
  const [couleur, setCouleur] = useState<string>(COULEURS[0].valeur);
  const [gomme, setGomme] = useState(false);
  const [nbTraits, setNbTraits] = useState(0);

  function densite() {
    return Math.min(window.devicePixelRatio || 1, DENSITE_MAX);
  }

  // Taille du canvas = taille affichée, et on redessine tout quand elle change.
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ajuster = () => {
      const d = densite();
      const largeur = c.clientWidth;
      c.width = Math.round(largeur * d);
      c.height = Math.round(largeur * RAPPORT * d);
      toutDessiner(c, traits.current, d);
    };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(c);
    return () => observateur.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    exporter() {
      const c = canvas.current;
      if (!c || traits.current.length === 0 || estVide(c)) return null;
      const image = c.toDataURL("image/png");
      if (image.length <= SIGNATURE_TAILLE_MAX) return image;
      // Trop lourde : on la redessine plus petite.
      const petit = document.createElement("canvas");
      petit.width = 480;
      petit.height = Math.round(petit.width * RAPPORT);
      toutDessiner(petit, traits.current, 1);
      return petit.toDataURL("image/png");
    },
  }));

  function position(e: PointerEvent<HTMLCanvasElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width];
  }

  function onPointerDown(e: PointerEvent<HTMLCanvasElement>) {
    if (desactivee || !e.isPrimary) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    enCours.current = {
      couleur: gomme ? null : couleur,
      epaisseur: gomme ? EPAISSEUR_GOMME : EPAISSEUR_CRAYON,
      points: [position(e)],
    };
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (c && ctx) dessinerTrait(ctx, enCours.current, c.width / densite());
  }

  function onPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    const t = enCours.current;
    const c = canvas.current;
    if (!t || !c || !e.isPrimary) return;
    const p = position(e);
    const [px, py] = t.points[t.points.length - 1];
    if (Math.hypot(p[0] - px, p[1] - py) < 0.003) return; // trop près du point précédent
    t.points.push(p);
    // Pendant le geste, on redessine tout : le trait en cours reste lisse et la gomme exacte.
    toutDessiner(c, [...traits.current, t], densite());
  }

  function onPointerUp(e: PointerEvent<HTMLCanvasElement>) {
    const t = enCours.current;
    if (!t || !e.isPrimary) return;
    enCours.current = null;
    traits.current = [...traits.current, t];
    setNbTraits(traits.current.length);
    onModifie?.();
  }

  function annuler() {
    traits.current = traits.current.slice(0, -1);
    setNbTraits(traits.current.length);
    if (canvas.current) toutDessiner(canvas.current, traits.current, densite());
    onModifie?.();
  }

  function effacer() {
    traits.current = [];
    setNbTraits(0);
    if (canvas.current) toutDessiner(canvas.current, [], densite());
    onModifie?.();
  }

  const outil = "flex size-12 items-center justify-center rounded-full border-2 transition-colors disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2" role="toolbar" aria-label="Outils de dessin">
        <div className="flex gap-2">
          {COULEURS.map((c) => {
            const choisie = !gomme && couleur === c.valeur;
            return (
              <button
                key={c.valeur}
                type="button"
                aria-label={c.nom}
                aria-pressed={choisie}
                disabled={desactivee}
                onClick={() => {
                  setCouleur(c.valeur);
                  setGomme(false);
                }}
                className={cn(
                  "size-11 rounded-full border-2 border-card ring-offset-2 ring-offset-background transition-shadow disabled:opacity-40",
                  choisie ? "ring-4 ring-foreground" : "ring-2 ring-border",
                )}
                style={{ backgroundColor: c.valeur }}
              />
            );
          })}
        </div>
        <button
          type="button"
          aria-label="Gomme"
          aria-pressed={gomme}
          disabled={desactivee}
          onClick={() => setGomme((g) => !g)}
          className={cn(outil, gomme ? "border-foreground bg-foreground text-background" : "border-border bg-card")}
        >
          <Eraser className="size-6" />
        </button>
      </div>

      <canvas
        ref={canvas}
        aria-label="Zone de signature : dessine ta signature d'artiste"
        className={cn(
          "aspect-[5/3] w-full touch-none rounded-2xl border-2 border-dashed border-foreground bg-card",
          gomme ? "cursor-cell" : "cursor-crosshair",
          desactivee && "opacity-60",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Dessine ta signature d&apos;artiste, pas un simple paraphe.</p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Annuler le dernier trait"
            disabled={desactivee || nbTraits === 0}
            onClick={annuler}
            className={cn(outil, "border-border bg-card")}
          >
            <Undo2 className="size-6" />
          </button>
          <button
            type="button"
            disabled={desactivee || nbTraits === 0}
            onClick={effacer}
            className={cn(outil, "w-auto gap-1 border-border bg-card px-4 text-base")}
          >
            <Trash2 className="size-5" /> Effacer
          </button>
        </div>
      </div>
    </div>
  );
}
