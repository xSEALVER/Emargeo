import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/auth";

export function LogoutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/connexion" });
      }}
    >
      <Button type="submit" variant="outline">
        Se déconnecter
      </Button>
    </form>
  );
}
