import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: vi.fn() }, allocation: { findMany: vi.fn() } },
}));
vi.mock("@/modules/identity/services/authz", () => ({ requireUser: vi.fn() }));

import { prisma } from "@/lib/prisma";
import { GET } from "@app/api/agenda/[file]/route";

const TOKEN = "3f2b8c1e-5a64-4d0b-9c7e-1a2b3c4d5e6f";
const get = (file: string) =>
  GET(new Request(`https://app.exemplo/api/agenda/${file}`), { params: Promise.resolve({ file }) });

const alocacao = {
  id: "al1",
  status: "CONFIRMED",
  checkedInAt: null,
  swapRequest: null,
  slot: {
    occurrenceId: "o1",
    role: { name: "Som" },
    occurrence: {
      date: new Date("2026-10-18T22:00:00Z"),
      schedule: { durationMin: 120, ministry: { name: "Louvor", repertoireEnabled: false } },
    },
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "u1" } as never);
  vi.mocked(prisma.allocation.findMany).mockResolvedValue([alocacao] as never);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/agenda/[file]", () => {
  it("endereco da igreja", async () => {
    vi.stubEnv("CHURCH_ADDRESS", "Rua Antônio Nobre Filho, 155 - Bairro Jabour, Vitória/ES");
    const com = (await (await get(`${TOKEN}.ics`)).text()).replace(/\r\n /g, "");
    expect(com.split("\r\n")).toContain(
      "LOCATION:Rua Antônio Nobre Filho\\, 155 - Bairro Jabour\\, Vitória/ES",
    );

    for (const vazio of [undefined, "", "   "]) {
      vi.stubEnv("CHURCH_ADDRESS", vazio);
      const sem = await (await get(`${TOKEN}.ics`)).text();
      expect(sem).toContain("BEGIN:VEVENT");
      expect(sem).not.toContain("LOCATION");
    }
  });

  it("sem escala", async () => {
    vi.mocked(prisma.allocation.findMany).mockResolvedValue([]);
    const res = await get(`${TOKEN}.ics`);
    const body = await res.text();
    expect(res.status).toBe(200);
    expect(body.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(body.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(body).not.toContain("BEGIN:VEVENT");
  });

  it("token invalido", async () => {
    const malformados = [];
    // uuid com sobra chegaria a coluna uuid e viraria 500
    for (const file of ["abc.ics", TOKEN, `${TOKEN}0.ics`, `0${TOKEN}.ics`, ".ics"]) malformados.push(await get(file));
    expect(prisma.user.findUnique).not.toHaveBeenCalled();

    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    const desconhecido = await get(`${TOKEN}.ics`);
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);

    const respostas = [...malformados, desconhecido];
    expect(respostas.map((r) => r.status)).toEqual(Array(6).fill(404));
    expect(await Promise.all(respostas.map((r) => r.text()))).toEqual(Array(6).fill("Agenda não encontrada."));
    expect(prisma.allocation.findMany).not.toHaveBeenCalled();
  });

  it("falha do banco", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const erro = () => new Error(`conexao caiu ao buscar ${TOKEN}`);

    vi.mocked(prisma.user.findUnique).mockRejectedValueOnce(erro());
    const noToken = await get(`${TOKEN}.ics`);
    vi.mocked(prisma.allocation.findMany).mockRejectedValueOnce(erro());
    const nasEscalas = await get(`${TOKEN}.ics`);

    for (const res of [noToken, nasEscalas]) {
      expect(res.status).toBe(500);
      expect(await res.text()).not.toContain("VCALENDAR");
    }
    expect(log).toHaveBeenCalledTimes(2);
    const logado = JSON.stringify(log.mock.calls);
    expect(logado).toContain("conexao caiu ao buscar [token]");
    expect(logado).not.toContain(TOKEN);
  });
});
