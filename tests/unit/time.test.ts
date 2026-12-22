import { describe, it, expect } from "vitest";
import { fmtTime, fmtDate, fmtDateTime, dateParts, startOfDay } from "@/lib/time";

// America/Sao_Paulo = UTC-3 (sem horario de verao desde 2019).
// Regra da constituicao: armazenar UTC, exibir America/Sao_Paulo.
describe("time — exibicao em America/Sao_Paulo", () => {
  it("converte UTC -> horario local (UTC-3)", () => {
    // 22:00 UTC == 19:00 em Sao Paulo
    expect(fmtTime(new Date(Date.UTC(2026, 6, 14, 22, 0)))).toBe("19:00");
  });

  it("volta o dia ao cruzar a meia-noite UTC", () => {
    // 01:00 UTC do dia 15 == 22:00 do dia 14 em Sao Paulo
    const d = new Date(Date.UTC(2026, 6, 15, 1, 0));
    expect(fmtTime(d)).toBe("22:00");
    expect(fmtDate(d)).toMatch(/14/); // dia 14 local, nao 15
  });

  it("fmtDateTime junta data e hora locais", () => {
    const d = new Date(Date.UTC(2026, 6, 14, 22, 0));
    expect(fmtDateTime(d)).toBe(`${fmtDate(d)} · 19:00`);
  });

  it.each([
    ["2026-11-08T21:00:00Z", { day: "08", month: "NOV", weekday: "domingo", time: "18:00" }],
    // 02:30 UTC do dia 1 ainda e 23:30 do dia 31 em Sao Paulo.
    ["2026-11-01T02:30:00Z", { day: "31", month: "OUT", weekday: "sábado", time: "23:30" }],
  ])("partes da data: %s", (utc, partes) => {
    expect(dateParts(new Date(utc))).toEqual(partes);
  });

  it("calculates the start of the day correctly in the local timezone", () => {
    // 15:00 in Sao Paulo
    const d = new Date(Date.UTC(2026, 6, 14, 18, 0));
    const start = startOfDay(d);
    // 00:00 in Sao Paulo = 03:00 UTC
    expect(start.getTime()).toBe(Date.UTC(2026, 6, 14, 3, 0));
  });
});
