// On reste connecté tant que le site est ouvert, et encore 15 minutes après l'avoir quitté (EF-41).
export const LOGIN_DURATION_SECONDS = 15 * 60;

// Une page ouverte prolonge la connexion à ce rythme (voir components/keep-alive.tsx).
export const KEEP_ALIVE_MS = 60 * 1000;
