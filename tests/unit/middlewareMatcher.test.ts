import { describe, it, expect } from "vitest";
import { config } from "../../middleware";

describe("middleware", () => {
  it("feed fora do middleware", () => {
    const casa = (path: string) => config.matcher.some((m) => new RegExp(`^${m}$`).test(path));
    expect(casa("/api/agenda/x.ics")).toBe(false);
    expect(casa("/api/cron/reminders")).toBe(false);
    expect(casa("/perfil")).toBe(true);
    expect(casa("/api/push/test")).toBe(true);
  });
});
