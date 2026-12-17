// Éclaboussures de peinture sur le fond de l'accueil étudiant, comme sur une toile d'atelier.
// « Aléatoires mais stables » : tirées à partir d'une graine (élève + semaine), elles ne bougent
// pas quand la page se recharge toute seule, et changent d'une semaine à l'autre.
// Posées surtout sur les bords, légères et derrière le contenu : la lecture reste facile.

const COULEURS = ["#e4572e", "#f3a712", "#3a86ff", "#8338ec", "#06d6a0", "#ff006e"];

/** Petit générateur pseudo-aléatoire (mulberry32) : même graine, même suite. */
function generateur(graine: string) {
  let h = 1779033703;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Une tache irrégulière : des points autour d'un centre, reliés par des courbes. */
function tache(alea: () => number, rayon: number): string {
  const n = 9 + Math.floor(alea() * 5);
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2;
    const r = rayon * (0.65 + alea() * 0.45) * (alea() < 0.2 ? 1.35 : 1); // quelques pointes
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  const milieu = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const depart = milieu(points[n - 1], points[0]);
  let d = `M${depart[0].toFixed(1)} ${depart[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const m = milieu(points[i], points[(i + 1) % n]);
    d += ` Q${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

type Eclaboussure = {
  x: number;
  y: number;
  taille: number;
  rotation: number;
  couleur: string;
  opacite: number;
  chemin: string;
  gouttes: { cx: number; cy: number; r: number }[];
};

function tirer(graine: string, nombre: number): Eclaboussure[] {
  const alea = generateur(graine);
  return Array.from({ length: nombre }, (_, i) => {
    const rayon = 40;
    // Une sur deux à gauche, une sur deux à droite : le centre de l'écran reste libre.
    const x = i % 2 === 0 ? -3 + alea() * 6 : 97 + alea() * 6;
    const y = 4 + ((i + alea()) / nombre) * 92;
    const gouttes = Array.from({ length: 3 + Math.floor(alea() * 5) }, () => {
      const angle = alea() * Math.PI * 2;
      const distance = rayon * (1.15 + alea() * 0.9);
      return { cx: Math.cos(angle) * distance, cy: Math.sin(angle) * distance, r: 2 + alea() * 6 };
    });
    return {
      x,
      y,
      taille: 100 + alea() * 90,
      rotation: alea() * 360,
      couleur: COULEURS[Math.floor(alea() * COULEURS.length)],
      opacite: 0.18 + alea() * 0.14,
      chemin: tache(alea, rayon),
      gouttes,
    };
  });
}

export function Eclaboussures({ graine }: { graine: string }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {tirer(graine, 6).map((e, i) => (
        <svg
          key={i}
          viewBox="-100 -100 200 200"
          width={e.taille}
          height={e.taille}
          className="absolute"
          style={{
            left: `${e.x}%`,
            top: `${e.y}%`,
            transform: `translate(-50%, -50%) rotate(${e.rotation}deg)`,
            opacity: e.opacite,
          }}
        >
          <path d={e.chemin} fill={e.couleur} />
          {e.gouttes.map((g, j) => (
            <circle key={j} cx={g.cx} cy={g.cy} r={g.r} fill={e.couleur} />
          ))}
        </svg>
      ))}
    </div>
  );
}
