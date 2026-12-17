"use client";

// Effet d'atelier sur l'accueil étudiant : à chaque clic (ou appui au doigt), une petite tache
// de peinture apparaît à cet endroit puis s'efface. Elle ne bloque jamais le clic
// (pointer-events: none) et n'apparaît pas si le téléphone demande moins d'animations.
import { useEffect, useState } from "react";

const COULEURS = ["#e4572e", "#f3a712", "#3a86ff", "#8338ec", "#06d6a0", "#ff006e"];

type Touche = { id: number; x: number; y: number; couleur: string; rotation: number; chemin: string };

/** Tache irrégulière, tirée au hasard à chaque clic. */
function chemin(): string {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 14 + Math.random() * 9;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const m = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const d0 = m(pts[n - 1], pts[0]);
  let d = `M${d0[0].toFixed(1)} ${d0[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const mi = m(pts[i], pts[(i + 1) % n]);
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mi[0].toFixed(1)} ${mi[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

export function TouchePeinture() {
  const [touches, setTouches] = useState<Touche[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    function onPointerDown(e: PointerEvent) {
      const touche: Touche = {
        id: id++,
        x: e.clientX,
        y: e.clientY,
        couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
        rotation: Math.random() * 360,
        chemin: chemin(),
      };
      setTouches((t) => [...t.slice(-7), touche]); // au plus 8 à l'écran
      setTimeout(() => setTouches((t) => t.filter((x) => x.id !== touche.id)), 900);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      {touches.map((t) => (
        <svg
          key={t.id}
          viewBox="-40 -40 80 80"
          width="64"
          height="64"
          className="touche-peinture absolute"
          style={{ left: t.x - 32, top: t.y - 32, ["--rotation" as string]: `${t.rotation}deg` }}
        >
          <path d={t.chemin} fill={t.couleur} />
          <circle cx="26" cy="-14" r="3.5" fill={t.couleur} />
          <circle cx="-24" cy="20" r="2.5" fill={t.couleur} />
          <circle cx="-8" cy="-30" r="2" fill={t.couleur} />
        </svg>
      ))}
    </div>
  );
}
