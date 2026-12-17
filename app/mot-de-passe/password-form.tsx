"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "./actions";

export function PasswordForm({ retour, minLength }: { retour: string; minLength: number }) {
  const [state, action, pending] = useActionState(changePassword, null);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="retour" value={retour} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Nouveau mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          aria-describedby="password-help"
          required
          className="h-12"
        />
        <p id="password-help" className="text-sm text-muted-foreground">
          Au moins {minLength} caractères, dont un caractère spécial (par exemple ! ? - @).
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmation">Confirme le mot de passe</Label>
        <Input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          className="h-12"
        />
      </div>
      {state && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12 text-base">
        {pending ? "Enregistrement..." : "Enregistrer"}
      </Button>
    </form>
  );
}
