// Flux SSE de l'écran projeté (EF-12, EF-13). Contrat, section 6.
// Pour l'instant : seulement l'événement `code`. L'événement `presences` viendra avec l'appel.
// Rien en mémoire entre deux requêtes : le code est recalculé (EQ-06, EQ-09).
// Réservé au formateur propriétaire (EF-03, EF-44) : sinon un élève lirait le code sans être en classe.
import { requireApiRole } from "@/lib/auth/access";
import { findOwnedSession } from "@/lib/auth/seances";
import { db } from "@/lib/db";
import { currentCode } from "@/lib/session-code";

export async function GET(req: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  const { user, response } = await requireApiRole("FORMATEUR");
  if (!user) return response;
  const { sessionId } = await params;

  if (!(await findOwnedSession(sessionId, user.id))) {
    const existe = await db.session.findUnique({ where: { id: sessionId }, select: { id: true } });
    return existe
      ? Response.json({ erreur: "ACCES_REFUSE", message: "Cette séance n'est pas la tienne." }, { status: 403 })
      : Response.json({ erreur: "SEANCE_INCONNUE", message: "Cette séance n'existe pas." }, { status: 404 });
  }

  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let ferme = false;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const envoyerCode = () => {
        if (ferme) return;
        const { code, expireLe } = currentCode(sessionId, new Date());
        const data = JSON.stringify({ code, expireLe: expireLe.toISOString() });
        controller.enqueue(encoder.encode(`event: code\ndata: ${data}\n\n`));
        // Prochain envoi juste après le changement de code.
        timer = setTimeout(envoyerCode, expireLe.getTime() - Date.now() + 50);
      };

      envoyerCode();

      // Arrêter quand le navigateur se déconnecte.
      req.signal.addEventListener("abort", () => {
        ferme = true;
        clearTimeout(timer);
        try {
          controller.close();
        } catch {
          // déjà fermé
        }
      });
    },
    cancel() {
      ferme = true;
      clearTimeout(timer);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
