import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/access";

const HOME = {
  SUPER_ADMIN: "/admin",
  FORMATEUR: "/formateur",
  ETUDIANT: "/etudiant",
} as const;

export default async function HomePage() {
  const user = await requireUser();
  redirect(HOME[user.role]);
}
