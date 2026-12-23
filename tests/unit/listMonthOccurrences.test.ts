import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: { occurrence: { findMany: vi.fn() } },
}));

import { prisma } from "@/lib/prisma";
import { listMonthOccurrences } from "@/modules/scheduling/services/listMonthOccurrences";

function row(id: string, published: boolean, repertoireEnabled = false) {
  return {
    id,
    scheduleId: "sc1",
    date: new Date("2026-10-11T22:00:00Z"),
    published,
    schedule: { ministryId: "m1", rotationCycle: null, title: "Culto", ministry: { name: "Louvor", repertoireEnabled } },
    slots: [],
  };
}

describe("listMonthOccurrences", () => {
  it("cor do ministerio: valida passa, nula vira a cor da marca", async () => {
    const comCor = (id: string, color: string | null) => {
      const r = row(id, true);
      return { ...r, schedule: { ...r.schedule, ministry: { ...r.schedule.ministry, color } } };
    };
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([comCor("o1", "#e0605a"), comCor("o2", null)] as never);

    const items = await listMonthOccurrences(["m1"], 2026, 10, []);

    expect(items.map((i) => i.ministryColor)).toEqual(["#e0605a", "#4260e6"]);
  });

  it("ministerio e nome separados, com o titulo junto para o WhatsApp", async () => {
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([row("o1", true)] as never);

    const [item] = await listMonthOccurrences(["m1"], 2026, 10, []);

    expect([item.ministry, item.name, item.title]).toEqual(["Louvor", "Culto", "Louvor · Culto"]);
  });

  it("rascunho so para gerenciaveis e item carrega published", async () => {
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([row("o1", true), row("o2", false)] as never);

    const items = await listMonthOccurrences(["m1", "m2"], 2026, 10, ["m1"]);

    expect(prisma.occurrence.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          schedule: { ministryId: { in: ["m1", "m2"] } },
          OR: [{ published: true }, { schedule: { ministryId: { in: ["m1"] } } }],
        }),
      }),
    );
    expect(items.map((i) => [i.occurrenceId, i.published])).toEqual([
      ["o1", true],
      ["o2", false],
    ]);
  });

  it("repertoireEnabled acompanha o flag do ministerio da data", async () => {
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([
      row("o1", true, true),
      row("o2", true, false),
    ] as never);

    const items = await listMonthOccurrences(["m1"], 2026, 10, []);

    expect(items.map((i) => [i.occurrenceId, i.repertoireEnabled])).toEqual([
      ["o1", true],
      ["o2", false],
    ]);
  });

  it("vagas saem em ordem alfabetica de funcao, nao na ordem do banco", async () => {
    const slot = (id: string, name: string) => ({ id, roleId: `r-${id}`, active: true, role: { name }, allocation: null });
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([
      { ...row("o1", true), slots: [slot("1", "Vocal"), slot("2", "Órgão"), slot("3", "Bateria"), slot("4", "Violão")] },
    ] as never);

    const [item] = await listMonthOccurrences(["m1"], 2026, 10, []);

    expect(item.slots.map((s) => s.role)).toEqual(["Bateria", "Órgão", "Violão", "Vocal"]);
  });

  it("time vem em HH:mm no fuso do app", async () => {
    // 22:00 UTC = 19:00 em America/Sao_Paulo
    vi.mocked(prisma.occurrence.findMany).mockResolvedValue([row("o1", true)] as never);

    const [item] = await listMonthOccurrences(["m1"], 2026, 10, []);

    expect(item.time).toBe("19:00");
    expect(item.dayKey).toBe("2026-10-11");
  });
});
