import { describe, it, expect } from "vitest";
import { buildCalendarFeed, type CalendarFeedItem } from "@/modules/scheduling/domain/calendarFeed";

const NOW = new Date("2026-10-15T15:00:00Z");

function item(overrides: Partial<CalendarFeedItem> = {}): CalendarFeedItem {
  return {
    allocationId: "al1",
    date: new Date("2026-10-18T22:00:00Z"), // domingo, 19:00 em Sao Paulo
    durationMin: 120,
    ministry: "Louvor",
    role: "Bateria",
    status: "CONFIRMED",
    ...overrides,
  };
}

const feed = (...items: CalendarFeedItem[]) => buildCalendarFeed({ items, now: NOW });
const unfold = (s: string) => s.replace(/\r\n /g, "");
const lines = (s: string) => unfold(s).split("\r\n");

describe("buildCalendarFeed", () => {
  it("um evento por alocacao", () => {
    const out = lines(feed(item(), item({ allocationId: "al2", role: "Vocal" })));
    expect(out.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(2);
    expect(out.filter((l) => l === "END:VEVENT")).toHaveLength(2);
    expect(out.filter((l) => l.startsWith("UID:"))).toEqual(["UID:al1@getsemani-app", "UID:al2@getsemani-app"]);
  });

  it("titulo inicio e fim", () => {
    const out = lines(feed(item()));
    expect(out).toContain("SUMMARY:Louvor · Bateria");
    expect(out).toContain("DTSTART:20261018T220000Z");
    expect(out).toContain("DTEND:20261019T000000Z");
    expect(out).toContain("DTSTAMP:20261015T150000Z");
    expect(lines(feed(item({ durationMin: 90 })))).toContain("DTEND:20261018T233000Z");
  });

  it("pendente e confirmada", () => {
    const pendente = lines(feed(item({ status: "PENDING" })));
    expect(pendente).toContain("SUMMARY:Louvor · Bateria (a confirmar)");
    expect(pendente).toContain("STATUS:TENTATIVE");
    const confirmada = lines(feed(item()));
    expect(confirmada).toContain("SUMMARY:Louvor · Bateria");
    expect(confirmada).toContain("STATUS:CONFIRMED");
  });

  it("escapa texto", () => {
    const out = lines(feed(item({ ministry: "Som; Luz, Vídeo", role: "A\\B\r\nC\nD\rE" })));
    expect(out).toContain("SUMMARY:Som\\; Luz\\, Vídeo · A\\\\B\\nC\\nD\\nE");
  });

  it("dobra linhas", () => {
    const nome = "çãoé🎵".repeat(40); // 200 caracteres
    const raw = feed(item({ ministry: nome }));
    expect(raw.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(raw.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const fisicas = raw.split("\r\n");
    expect(Math.max(...fisicas.map((l) => Buffer.byteLength(l)))).toBe(75);
    // surrogate solto viraria U+FFFD ao codificar em UTF-8
    expect(fisicas.every((l) => Buffer.from(l).toString("utf8") === l)).toBe(true);
    expect(lines(raw)).toContain(`SUMMARY:${nome} · Bateria`);
  });

  it("atualizacao a cada hora", () => {
    const out = lines(feed());
    expect(out).toContain("REFRESH-INTERVAL;VALUE=DURATION:PT1H");
    expect(out).toContain("X-PUBLISHED-TTL:PT1H");
  });
});
