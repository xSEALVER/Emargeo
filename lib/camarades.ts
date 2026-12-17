// Images des camarades (EF-71), lues dans public/camarades/ : déposer un PNG suffit,
// sans toucher au code. 25 images aujourd'hui (150 x 150 px au maximum), au moins 10 nécessaires (une classe
// a 10 élèves au plus, EF-70) pour qu'aucun personnage n'apparaisse deux fois dans une séance.
// Serveur uniquement (lecture du disque).
import { readdirSync } from "node:fs";
import { join } from "node:path";

const DOSSIER = join(process.cwd(), "public", "camarades");

/** Noms des images disponibles, dans un ordre stable (camarade_2 avant camarade_10). */
export function camaradesDisponibles(): string[] {
  try {
    return readdirSync(DOSSIER)
      .filter((f) => f.toLowerCase().endsWith(".png"))
      .sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
  } catch {
    return [];
  }
}
