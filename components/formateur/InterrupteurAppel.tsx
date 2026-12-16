"use client";

// Grand interrupteur de l'appel (EF-58), lisible sur l'écran projeté.
// Glissé à droite : présent. À gauche : absent (ou pas encore marqué).
import { Switch } from "@base-ui/react/switch";
import { cn } from "cn";

export function InterrupteurAppel({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (present: boolean) => void;
  label: string;
}) {
  return (
    <Switch.Root
      checked={checked}
      disabled={disabled}
      onCheckedChange={(c) => onChange(c)}
      aria-label={label}
      className={cn(
        "relative inline-flex h-10 w-[4.5rem] shrink-0 cursor-pointer items-center rounded-full border-2 border-foreground p-1 transition-colors outline-none",
        "focus-visible:ring-4 focus-visible:ring-ring/40",
        "data-checked:bg-foreground data-unchecked:bg-card",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
      )}
    >
      <Switch.Thumb
        className={cn(
          "block size-7 rounded-full transition-transform duration-200 ease-out motion-reduce:transition-none",
          "data-checked:translate-x-8 data-checked:bg-background data-unchecked:translate-x-0 data-unchecked:bg-foreground",
        )}
      />
    </Switch.Root>
  );
}
