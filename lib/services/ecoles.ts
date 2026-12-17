// Écoles du centre, gérées par le super admin (EF-30, EF-54).
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ErreurMetier } from "./erreurs";

export async function creerEcole(nom: string) {
  const name = nom.trim().replace(/\s+/g, " ");
  if (!name) throw new ErreurMetier("CHAMP_MANQUANT", "Le nom de l'école est obligatoire.");
  if (name.length > 60) throw new ErreurMetier("CHAMP_MANQUANT", "Le nom de l'école est trop long.");

  // Le nom est unique en base ; on refuse aussi « lyon » s'il existe déjà « Lyon ».
  const existante = await db.ecole.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
    select: { id: true },
  });
  if (existante) throw new ErreurMetier("ECOLE_EXISTE", `L'école « ${name} » existe déjà.`);

  try {
    return await db.ecole.create({ data: { name }, select: { id: true, name: true } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new ErreurMetier("ECOLE_EXISTE", `L'école « ${name} » existe déjà.`);
    }
    throw e;
  }
}

export function listerEcoles() {
  return db.ecole.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
}
