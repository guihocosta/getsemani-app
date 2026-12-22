import { describe, it, expect, vi } from "vitest";

const construtor = vi.hoisted(() => vi.fn());
vi.mock("@prisma/client", () => ({
  PrismaClient: class {
    constructor(options: unknown) {
      construtor(options);
    }
  },
}));

describe("src/lib/prisma", () => {
  it("client do app omite o token da agenda", async () => {
    await import("@/lib/prisma");
    expect(construtor).toHaveBeenCalledTimes(1);
    expect(construtor).toHaveBeenCalledWith(
      expect.objectContaining({ omit: { user: { calendarToken: true } } }),
    );
  });
});
