import { describe, it, expect } from "vitest";
import { ministryColor } from "@/modules/ministries/domain/color";

describe("ministryColor", () => {
  it.each([
    ["#e0605a", "#e0605a"],
    ["#E0605A", "#E0605A"],
    [null, "#4260e6"],
    ["", "#4260e6"],
    ["red", "#4260e6"],
    ["#12345", "#4260e6"],
    ["#123456;x", "#4260e6"],
  ])("cor do ministerio: %s -> %s", (salva, esperada) => {
    expect(ministryColor(salva)).toBe(esperada);
  });
});
