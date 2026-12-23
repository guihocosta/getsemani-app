import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: { allocation: { findMany: vi.fn(async () => []) } },
}));

import { prisma } from "@/lib/prisma";
import { getMySchedule } from "@/modules/scheduling/services/getMySchedule";

describe("getMySchedule", () => {
  it("so ocorrencia publicada entra na agenda do voluntario", async () => {
    const from = new Date("2026-10-02T03:00:00Z");
    await getMySchedule("u1", from);

    expect(prisma.allocation.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "u1",
          slot: { occurrence: { status: "ACTIVE", published: true, date: { gte: from } } },
        },
      }),
    );
  });

  it("repertoireEnabled e occurrenceId acompanham a data", async () => {
    vi.mocked(prisma.allocation.findMany).mockResolvedValue([
      {
        id: "al1",
        status: "CONFIRMED",
        checkedInAt: null,
        swapRequest: null,
        slot: {
          occurrenceId: "o1",
          role: { name: "Som" },
          occurrence: {
            date: new Date("2026-10-11T22:00:00Z"),
            schedule: { ministry: { name: "Louvor", repertoireEnabled: true } },
          },
        },
      },
    ] as never);

    const [item] = await getMySchedule("u1", new Date("2026-10-02T03:00:00Z"));

    expect(item.occurrenceId).toBe("o1");
    expect(item.repertoireEnabled).toBe(true);
  });
});

describe("getMySchedule: ordem", () => {
  it("por data e, na mesma data, por nome da funcao", async () => {
    const alloc = (role: string, date: string) => ({
      id: role,
      status: "CONFIRMED",
      checkedInAt: null,
      swapRequest: null,
      slot: {
        occurrenceId: "o1",
        role: { name: role },
        occurrence: { date: new Date(date), schedule: { ministry: { name: "Louvor", repertoireEnabled: true } } },
      },
    });
    vi.mocked(prisma.allocation.findMany).mockResolvedValue([
      alloc("Vocal", "2026-10-15T21:00:00Z"),
      alloc("Órgão", "2026-10-15T21:00:00Z"),
      alloc("Bateria", "2026-10-15T21:00:00Z"),
      alloc("Violão", "2026-10-11T21:00:00Z"),
    ] as never);

    const itens = await getMySchedule("u1", new Date("2026-10-02T03:00:00Z"));

    expect(itens.map((i) => i.role)).toEqual(["Violão", "Bateria", "Órgão", "Vocal"]);
  });
});

describe("getMySchedule: cor", () => {
  it("cor do ministerio: valida passa, nula vira a cor da marca", async () => {
    const alloc = (id: string, color: string | null) => ({
      id,
      status: "CONFIRMED",
      checkedInAt: null,
      swapRequest: null,
      slot: {
        occurrenceId: `o-${id}`,
        role: { name: "Som" },
        occurrence: {
          date: new Date("2026-10-11T22:00:00Z"),
          schedule: { ministry: { name: "Louvor", color, repertoireEnabled: false } },
        },
      },
    });
    vi.mocked(prisma.allocation.findMany).mockResolvedValue([alloc("a1", "#e0605a"), alloc("a2", null)] as never);

    const items = await getMySchedule("u1", new Date("2026-10-02T03:00:00Z"));

    expect(items.map((i) => i.ministryColor)).toEqual(["#e0605a", "#4260e6"]);
  });
});

describe("getMySchedule: feed da agenda", () => {
  it("corte em 00:00 de hoje", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-10-16T02:00:00Z")); // 23:00 de 15/10 em Sao Paulo
      await getMySchedule("u1");
    } finally {
      vi.useRealTimers();
    }
    const where = vi.mocked(prisma.allocation.findMany).mock.lastCall![0]!.where!;
    expect(where).toEqual({
      userId: "u1",
      slot: {
        occurrence: { status: "ACTIVE", published: true, date: { gte: new Date("2026-10-15T03:00:00Z") } },
      },
    });
  });

  it("duracao da escala", async () => {
    vi.mocked(prisma.allocation.findMany).mockResolvedValue([
      {
        id: "al1",
        status: "CONFIRMED",
        checkedInAt: null,
        swapRequest: null,
        slot: {
          occurrenceId: "o1",
          role: { name: "Som" },
          occurrence: {
            date: new Date("2026-10-11T22:00:00Z"),
            schedule: { durationMin: 90, ministry: { name: "Louvor", repertoireEnabled: true } },
          },
        },
      },
    ] as never);
    const [item] = await getMySchedule("u1");
    expect(item.durationMin).toBe(90);
  });
});
