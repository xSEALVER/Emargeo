"use client";

// Gros bouton « Scanner le QR code ». On attend 0,35 s avant de changer de page, le temps
// de voir la tache de peinture du clic (touche-peinture.tsx). Sans délai si le téléphone
// demande moins d'animations, ou si l'on ouvre le lien dans un nouvel onglet.
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

export function BoutonScanner({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const router = useRouter();

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setTimeout(() => router.push(href), 350);
  }

  return (
    <Link href={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
