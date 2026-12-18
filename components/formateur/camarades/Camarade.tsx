"use client";

// Un camarade qui se promène en bas de l'écran (EF-71).
// La promenade est animée en requestAnimationFrame sur `transform`, sans re-rendu React.
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef } from "react";

const LARGEUR = 96; // px, largeur réservée à un personnage
const MARGE = 8; // px, distance minimale aux bords de l'écran

type Etat = {
  x: number;
  sens: 1 | -1;
  vitesse: number; // px/s
  pauseJusqua: number; // ms (horloge de requestAnimationFrame)
  prochaineDecision: number; // ms
  pas: number; // phase du dandinement
};

export function Camarade({
  prenom,
  image,
  immobile,
  xRepos,
}: {
  prenom: string;
  image: string;
  /** Réglage « réduire les animations » : le personnage reste à sa place. */
  immobile: boolean;
  /** Position quand il est immobile, entre 0 et 1. */
  xRepos: number;
}) {
  const corps = useRef<HTMLDivElement>(null);
  const silhouette = useRef<HTMLDivElement>(null);
  const etat = useRef<Etat | null>(null);

  // La position de repos ne compte que sans animation : sinon, l'arrivée d'un nouvel élève
  // déplacerait tous les personnages déjà en promenade.
  const repos = immobile ? xRepos : null;

  // Position de départ posée avant le premier affichage, pour ne pas voir le personnage sauter.
  useLayoutEffect(() => {
    const max = Math.max(MARGE, window.innerWidth - LARGEUR - MARGE);
    const x = repos !== null ? MARGE + repos * (max - MARGE) : MARGE + Math.random() * (max - MARGE);
    etat.current = {
      x,
      sens: Math.random() < 0.5 ? 1 : -1,
      vitesse: 35 + Math.random() * 45,
      pauseJusqua: 0,
      prochaineDecision: 0,
      pas: Math.random() * Math.PI * 2,
    };
    if (corps.current) corps.current.style.transform = `translateX(${x}px)`;
  }, [repos]);

  useEffect(() => {
    if (immobile) return;
    let frame = 0;
    let avant = 0;

    const avancer = (t: number) => {
      const e = etat.current;
      const el = corps.current;
      const sil = silhouette.current;
      if (!e || !el || !sil) return;

      const dt = avant ? Math.min(0.05, (t - avant) / 1000) : 0;
      avant = t;
      const max = Math.max(MARGE, window.innerWidth - LARGEUR - MARGE);

      // De temps en temps : une pause, un demi-tour ou un changement d'allure.
      if (t >= e.prochaineDecision) {
        const r = Math.random();
        if (r < 0.25) e.pauseJusqua = t + 800 + Math.random() * 2200;
        else if (r < 0.45) e.sens = e.sens === 1 ? -1 : 1;
        else if (r < 0.6) e.vitesse = 35 + Math.random() * 45;
        e.prochaineDecision = t + 1500 + Math.random() * 3500;
      }

      const enPause = t < e.pauseJusqua;
      if (!enPause) {
        e.x += e.sens * e.vitesse * dt;
        if (e.x <= MARGE) {
          e.x = MARGE;
          e.sens = 1;
        } else if (e.x >= max) {
          e.x = max;
          e.sens = -1;
        }
        e.pas += dt * e.vitesse * 0.25;
      }

      // Les images regardent vers la gauche : on les retourne quand il marche vers la droite.
      const saut = enPause ? 0 : Math.abs(Math.sin(e.pas)) * 6;
      el.style.transform = `translateX(${e.x}px)`;
      sil.style.transform = `translateY(${-saut}px) scaleX(${e.sens === 1 ? -1 : 1})`;

      frame = requestAnimationFrame(avancer);
    };

    frame = requestAnimationFrame(avancer);
    return () => cancelAnimationFrame(frame);
  }, [immobile]);

  return (
    <div
      ref={corps}
      className="absolute bottom-0 left-0 flex flex-col items-center gap-1 will-change-transform"
      style={{ width: LARGEUR }}
    >
      <span className="animate-in fade-in rounded-full border border-black/10 bg-white px-3 py-0.5 text-base font-semibold whitespace-nowrap text-black shadow-sm duration-300">
        {prenom}
      </span>
      <div className="animate-in fade-in zoom-in-50 duration-300">
        <div ref={silhouette} className="will-change-transform">
          {/* unoptimized : l'optimiseur de Next demande l'image sans cookie, proxy.ts le renvoie
              vers /connexion et l'image arrive vide. Les PNG font 150 px au plus, rien à optimiser. */}
          <Image src={`/camarades/${image}`} alt="" width={88} height={88} unoptimized draggable={false} className="size-[88px] object-contain select-none" />
        </div>
      </div>
    </div>
  );
}
