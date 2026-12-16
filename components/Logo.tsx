// Logo d'Emargeo, en police mono. Commun à tous les écrans.
import { cn } from "cn";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-mono font-bold tracking-tight text-foreground", className)}>
      emargeo<span className="animate-pulse motion-reduce:animate-none">_</span>
    </span>
  );
}
