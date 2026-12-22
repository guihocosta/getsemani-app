import { logError } from "@/lib/logError";
import { findUserIdByCalendarToken } from "@/modules/identity/services/calendarLink";
import { buildCalendarFeed } from "@/modules/scheduling/domain/calendarFeed";
import { getMySchedule } from "@/modules/scheduling/services/getMySchedule";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

function text(body: string, status: number) {
  return new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", ...NO_STORE } });
}

// O token e o segredo do link: sai da mensagem e da pilha antes de ir pro log.
function withoutToken(e: unknown, token: string): unknown {
  const err = e as { message?: string; code?: string; stack?: string };
  const clean = (s?: string) => (s && token ? s.replaceAll(token, "[token]") : s);
  return { message: clean(err?.message), code: err?.code, stack: clean(err?.stack) };
}

// Escalas de uma pessoa em iCalendar, para apps de agenda assinarem. Sem sessao:
// quem tem o link le. Falha responde 500, nunca calendario vazio, senao o app de
// agenda entenderia que as escalas acabaram e apagaria todas.
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const token = file.endsWith(".ics") ? file.slice(0, -".ics".length) : "";

  try {
    const userId = await findUserIdByCalendarToken(token);
    if (!userId) return text("Agenda não encontrada.", 404);

    const now = new Date();
    const body = buildCalendarFeed({
      items: await getMySchedule(userId),
      address: process.env.CHURCH_ADDRESS,
      now,
    });
    return new Response(body, {
      headers: { "Content-Type": "text/calendar; charset=utf-8", ...NO_STORE },
    });
  } catch (e) {
    logError("agenda.feed", withoutToken(e, token));
    return text("Agenda indisponível agora.", 500);
  }
}
