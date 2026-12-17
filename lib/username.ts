function normalize(part: string): string {
  return part
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** EF-40 : « Léa », « De La Tour » -> « lea.de-la-tour » */
export function buildUsername(prenom: string, nom: string): string {
  const parts = [normalize(prenom), normalize(nom)];
  if (parts.some((part) => part === "")) {
    throw new Error("Le prénom et le nom doivent contenir au moins une lettre.");
  }
  return parts.join(".");
}

/** EF-40 : en cas d'homonyme, marie.dupont, puis marie.dupont2, marie.dupont3... */
export function firstFreeUsername(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let number = 2;
  while (used.has(`${base}${number}`)) number++;
  return `${base}${number}`;
}
