import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: { user: { update: vi.fn() } } }));
vi.mock("@/modules/identity/services/authz", () => ({ requireUser: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServer: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/modules/identity/services/authz";
import { regenerateCalendarLinkAction } from "@app/(app)/perfil/actions";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireUser).mockResolvedValue({ id: "u1" } as never);
  vi.mocked(prisma.user.update).mockResolvedValue({ id: "u1" } as never);
});

describe("regenerateCalendarLinkAction", () => {
  it("troca so o proprio link", async () => {
    expect(regenerateCalendarLinkAction).toHaveLength(0);
    expect(await regenerateCalendarLinkAction()).toEqual({ ok: true });
    expect(await regenerateCalendarLinkAction()).toEqual({ ok: true });

    const chamadas = vi.mocked(prisma.user.update).mock.calls.map(([args]) => args);
    expect(chamadas.map((c) => c.where)).toEqual([{ id: "u1" }, { id: "u1" }]);
    const tokens = chamadas.map((c) => c.data.calendarToken as string);
    for (const t of tokens) expect(t).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(tokens[0]).not.toBe(tokens[1]);
  });

  it("troca so o proprio link: erro do banco e sessao ausente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(prisma.user.update).mockRejectedValueOnce(new Error("caiu"));
    expect(await regenerateCalendarLinkAction()).toMatchObject({ ok: false, code: "UNKNOWN" });

    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/login;303;" });
    vi.mocked(requireUser).mockRejectedValueOnce(redirect);
    await expect(regenerateCalendarLinkAction()).rejects.toBe(redirect);
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
  });
});
