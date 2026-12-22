import { describe, it, expect } from "vitest";
import { calendarLinks, calendarOptions } from "@/lib/calendarLinks";

const TOKEN = "3f2b8c1e-5a64-4d0b-9c7e-1a2b3c4d5e6f";

describe("calendarLinks", () => {
  it("tres links", () => {
    expect(calendarLinks("https://app.exemplo", TOKEN)).toEqual({
      https: `https://app.exemplo/api/agenda/${TOKEN}.ics`,
      webcal: `webcal://app.exemplo/api/agenda/${TOKEN}.ics`,
      google: `https://calendar.google.com/calendar/r?cid=webcal%3A%2F%2Fapp.exemplo%2Fapi%2Fagenda%2F${TOKEN}.ics`,
    });
  });
});

describe("calendarOptions", () => {
  it("botao do Google so fora do celular", () => {
    expect(calendarOptions("desktop").google).toBe(true);
    expect(calendarOptions("other").google).toBe(true);
    expect(calendarOptions("ios")).toMatchObject({ google: false, webcalLabel: "Adicionar à agenda do iPhone" });
    expect(calendarOptions("android")).toMatchObject({ google: false, webcalLabel: null });
  });
});
