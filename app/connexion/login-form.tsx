"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "./actions";

export function LoginForm({ retour }: { retour: string }) {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="retour" value={retour} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Identifiant</Label>
        <Input
          id="username"
          name="username"
          defaultValue={state?.username}
          placeholder="prenom.nom"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className="h-12"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          name="password"
          placeholder="mot de passe"
          type="password"
          autoComplete="current-password"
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
        {pending ? "Connexion..." : "Se connecter"}
      </Button>
    </form>
  );
}
