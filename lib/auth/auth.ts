import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { checkCredentials } from "./credentials";
import { LOGIN_DURATION_SECONDS } from "./duree";

// La connexion ne contient que l'identifiant de l'utilisateur. Le rôle et l'école
// sont relus en base (voir access.ts), donc toujours à jour.
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: LOGIN_DURATION_SECONDS },
  pages: { signIn: "/connexion" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      authorize: ({ username, password }) => checkCredentials(username, password),
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
