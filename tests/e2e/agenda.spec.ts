import { PrismaClient } from "@prisma/client";
import type { APIRequestContext, Page } from "@playwright/test";
import { test, expect } from "./harness/fixtures";
import { PERSONAS, type Persona } from "./harness/seed";
import { assertLocal, type Stack } from "./harness/stack";
import { SECRET_OMIT } from "../../src/lib/prismaOmit";

// Banco local explicito: sem datasource, o Prisma leria o .env, que e producao.
const { dbUrl } = JSON.parse(process.env.E2E_STACK!) as Stack;
assertLocal(dbUrl);
const db = new PrismaClient({ datasources: { db: { url: dbUrl } }, omit: SECRET_OMIT });
test.afterAll(() => db.$disconnect());

async function pessoa(persona: Persona) {
  return db.user.findUniqueOrThrow({
    where: { email: PERSONAS[persona] },
    select: { id: true, calendarToken: true },
  });
}

async function feed(request: APIRequestContext, token: string): Promise<string[]> {
  const res = await request.get(`/api/agenda/${token}.ics`);
  expect(res.status()).toBe(200);
  return (await res.text()).replace(/\r\n /g, "").split("\r\n");
}

// Linhas do evento de uma alocacao; [] quando ela nao esta no feed.
function evento(linhas: string[], allocationId: string): string[] {
  const i = linhas.indexOf(`UID:${allocationId}@getsemani-app`);
  return i < 0 ? [] : linhas.slice(i, linhas.indexOf("END:VEVENT", i));
}

// Data propria do teste (dezembro), para nao mexer nas que os outros specs leem.
async function comEscala(persona: Persona, run: (ids: { allocationId: string; occurrenceId: string }) => Promise<void>) {
  const { id: userId } = await pessoa(persona);
  const role = await db.role.findFirstOrThrow({ where: { name: "Porta" }, include: { ministry: { include: { schedules: true } } } });
  const occurrence = await db.occurrence.create({
    data: {
      scheduleId: role.ministry.schedules[0].id,
      date: new Date("2026-12-06T22:00:00Z"), // 19:00 em Sao Paulo
      slots: {
        create: { roleId: role.id, allocation: { create: { userId, source: "LEADER", status: "PENDING" } } },
      },
    },
    include: { slots: { include: { allocation: true } } },
  });
  try {
    await run({ allocationId: occurrence.slots[0].allocation!.id, occurrenceId: occurrence.id });
  } finally {
    await db.occurrence.delete({ where: { id: occurrence.id } });
  }
}

test.describe("feed", () => {
  test("feed sem cookie", async ({ request }) => {
    const { calendarToken } = await pessoa("voluntario");
    const res = await request.get(`/api/agenda/${calendarToken}.ics`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("text/calendar; charset=utf-8");
    expect(res.headers()["cache-control"]).toBe("private, no-store");
    const linhas = (await res.text()).split("\r\n");
    expect(linhas).toContain("X-WR-CALNAME:Escalas Getsêmani");
    expect(linhas.filter((l) => l.startsWith("SUMMARY:"))).toEqual(Array(4).fill("SUMMARY:Recepção · Porta"));
    expect(linhas.filter((l) => l.startsWith("DTSTART:"))).toEqual([
      "DTSTART:20261018T210000Z",
      "DTSTART:20261025T210000Z",
      "DTSTART:20261101T210000Z",
      "DTSTART:20261108T210000Z",
    ]);
  });

  test("mesmo evento atualiza", async ({ request }) => {
    const { calendarToken } = await pessoa("voluntario");
    await comEscala("voluntario", async ({ allocationId, occurrenceId }) => {
      const antes = evento(await feed(request, calendarToken), allocationId);
      expect(antes).toContain("DTSTART:20261206T220000Z");
      expect(antes).toContain("SUMMARY:Recepção · Porta (a confirmar)");

      await db.occurrence.update({ where: { id: occurrenceId }, data: { date: new Date("2026-12-06T21:00:00Z") } });
      await db.allocation.update({ where: { id: allocationId }, data: { status: "CONFIRMED" } });

      const linhas = await feed(request, calendarToken);
      const depois = evento(linhas, allocationId);
      expect(depois).toContain("DTSTART:20261206T210000Z");
      expect(depois).toContain("SUMMARY:Recepção · Porta");
      expect(linhas.filter((l) => l.startsWith("DTSTART:20261206"))).toHaveLength(1);
    });
  });

  test("troca muda de feed", async ({ request }) => {
    const quemPediu = await pessoa("voluntario");
    const quemAssumiu = await pessoa("confirmador");
    await comEscala("voluntario", async ({ allocationId }) => {
      await db.swapRequest.create({ data: { allocationId, requestedBy: quemPediu.id } });
      expect(evento(await feed(request, quemPediu.calendarToken), allocationId)).not.toEqual([]);
      expect(evento(await feed(request, quemAssumiu.calendarToken), allocationId)).toEqual([]);

      // Mesma escrita de claimSwap: a alocacao e reatribuida, nao recriada.
      await db.allocation.update({
        where: { id: allocationId },
        data: { userId: quemAssumiu.id, source: "SWAP", status: "CONFIRMED" },
      });
      expect(evento(await feed(request, quemPediu.calendarToken), allocationId)).toEqual([]);
      expect(evento(await feed(request, quemAssumiu.calendarToken), allocationId)).not.toEqual([]);
    });
  });

  test("evento some", async ({ request }) => {
    const { calendarToken } = await pessoa("voluntario");
    await comEscala("voluntario", async ({ allocationId, occurrenceId }) => {
      const presente = async () => evento(await feed(request, calendarToken), allocationId).length > 0;
      const data = (d: { status?: "ACTIVE" | "CANCELLED"; published?: boolean }) =>
        db.occurrence.update({ where: { id: occurrenceId }, data: d });

      expect(await presente()).toBe(true);
      await data({ status: "CANCELLED" });
      expect(await presente()).toBe(false);
      await data({ status: "ACTIVE", published: false });
      expect(await presente()).toBe(false);
      await data({ published: true });
      expect(await presente()).toBe(true);
      await db.allocation.delete({ where: { id: allocationId } });
      expect(await presente()).toBe(false);
    });
  });
});

test.describe("banco", () => {
  test("token omitido", async () => {
    const pessoaSolta = await db.user.findFirstOrThrow();
    const alocacao = await db.allocation.findFirstOrThrow({
      where: { userId: { not: null } },
      include: { user: true },
    });
    expect(pessoaSolta.email).toBeTruthy();
    expect(alocacao.user!.email).toBeTruthy();
    expect(Object.keys(pessoaSolta)).not.toContain("calendarToken");
    expect(Object.keys(alocacao.user!)).not.toContain("calendarToken");
  });

  test("um token por pessoa", async () => {
    const todos = await db.user.findMany({ select: { id: true, calendarToken: true } });
    expect(todos.length).toBeGreaterThan(5);
    expect(todos.every((u) => !!u.calendarToken)).toBe(true);
    expect(new Set(todos.map((u) => u.calendarToken)).size).toBe(todos.length);

    // Linhas que ja existiam: refaz o ALTER TABLE da migracao sobre uma copia.
    const distintos = await db.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(`CREATE TEMP TABLE pessoas_antigas ON COMMIT DROP AS SELECT id FROM "User"`);
      await tx.$executeRawUnsafe(
        `ALTER TABLE pessoas_antigas ADD COLUMN "calendarToken" UUID NOT NULL DEFAULT gen_random_uuid()`,
      );
      const [r] = await tx.$queryRawUnsafe<{ n: number }[]>(
        `SELECT count(DISTINCT "calendarToken")::int AS n FROM pessoas_antigas`,
      );
      return r.n;
    });
    expect(distintos).toBe(todos.length);

    await expect(
      db.user.update({ where: { id: todos[0].id }, data: { calendarToken: todos[1].calendarToken } }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});

test.describe("perfil", () => {
  test.use({ storageState: "tests/e2e/.auth/voluntario.json" });
  // A frio, o Next compila o Perfil, a action e o feed dentro do primeiro teste.
  test.describe.configure({ timeout: 90_000 });

  const secao = (page: Page) =>
    page.getByRole("heading", { name: "Escalas na sua agenda" }).locator("xpath=following-sibling::div[1]");

  async function abrir(page: Page) {
    await page.goto("/perfil");
    await expect(secao(page).getByRole("button", { name: "Copiar link" })).toBeVisible({ timeout: 45_000 });
    // vale para todo aparelho
    await expect(
      secao(page).getByText("O Google pode levar até 24 h para mostrar mudanças. O aviso no app chega na hora.", { exact: true }),
    ).toBeVisible();
    const { calendarToken } = await pessoa("voluntario");
    return { s: secao(page), token: calendarToken };
  }
  const webcal = (token: string) => `webcal://localhost:3100/api/agenda/${token}.ics`;
  const google = (token: string) => `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal(token))}`;

  test("perfil no computador", async ({ page, context }) => {
    await context.route("https://calendar.google.com/**", (r) => r.fulfill({ body: "ok" }));
    const { s, token } = await abrir(page);
    await expect(s.getByRole("link", { name: "Adicionar a outro app de agenda" })).toHaveAttribute("href", webcal(token));

    const [aba] = await Promise.all([
      context.waitForEvent("page"),
      s.getByRole("link", { name: "Adicionar ao Google Agenda" }).click(),
    ]);
    await aba.waitForURL("https://calendar.google.com/**");
    expect(aba.url()).toBe(google(token));
  });

  test.describe("iPhone", () => {
    test.use({
      viewport: { width: 390, height: 844 },
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    });
    test("perfil no iPhone", async ({ page }) => {
      const { s, token } = await abrir(page);
      await expect(s.getByRole("link", { name: "Adicionar à agenda do iPhone" })).toHaveAttribute("href", webcal(token));
      await expect(
        s.getByText("Usa Google Agenda? Abra o Perfil no computador e adicione por lá. Depois aparece no celular.", {
          exact: true,
        }),
      ).toBeVisible();
      await expect(s.getByRole("link")).toHaveCount(1);
    });
  });

  test.describe("Android", () => {
    test.use({
      viewport: { width: 390, height: 844 },
      userAgent:
        "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
    });
    test("perfil no Android", async ({ page }) => {
      const { s } = await abrir(page);
      await expect(
        s.getByText(
          "Abra o Perfil no computador e toque em Adicionar ao Google Agenda. Depois as escalas aparecem no celular.",
          { exact: true },
        ),
      ).toBeVisible();
      await expect(s.getByRole("link")).toHaveCount(0);
    });
  });

  test("copiar link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const { s, token } = await abrir(page);
    const link = `http://localhost:3100/api/agenda/${token}.ics`; // https em producao: mesma origem da pagina
    await s.getByRole("button", { name: "Copiar link" }).click();
    await expect(s.getByRole("button", { name: "Link copiado" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);

    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("negado"));
    });
    await abrir(page);
    await s.getByRole("button", { name: "Copiar link" }).click();
    await expect(s.getByLabel("Não deu para copiar. Selecione o link.")).toHaveValue(link);
  });

  test("gerar novo link", async ({ page, request }) => {
    const { s, token: antigo } = await abrir(page);
    const status = async (token: string) => (await request.get(`/api/agenda/${token}.ics`)).status();
    const dialogo = page.getByRole("dialog", { name: "Gerar novo link?" });
    let posts = 0;
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().endsWith("/perfil")) posts++;
    });

    await s.getByRole("button", { name: "Gerar novo link" }).click();
    await expect(
      dialogo.getByText(
        "O link atual para de funcionar. Remova a agenda antiga e adicione de novo com o link novo.",
        { exact: true },
      ),
    ).toBeVisible();
    await dialogo.getByRole("button", { name: "Cancelar" }).click();
    await page.waitForTimeout(1000); // tempo de um pedido indevido sair
    expect(posts).toBe(0);
    expect(await status(antigo)).toBe(200);
    expect((await pessoa("voluntario")).calendarToken).toBe(antigo);

    // Pagina nova: com o relogio fixo do harness, a saida do dialogo trava a segunda abertura.
    await abrir(page);
    await s.getByRole("button", { name: "Gerar novo link" }).click();
    await dialogo.getByRole("button", { name: "Gerar", exact: true }).click();
    await expect(s.getByRole("status")).toHaveText("Link novo gerado. Adicione de novo na sua agenda.");

    const { calendarToken: novo } = await pessoa("voluntario");
    expect(novo).not.toBe(antigo);
    await expect(s.getByRole("link", { name: "Adicionar ao Google Agenda" })).toHaveAttribute("href", google(novo));
    expect(await status(novo)).toBe(200);

    const velho = await request.get(`/api/agenda/${antigo}.ics`);
    const desconhecido = await request.get("/api/agenda/00000000-0000-4000-8000-0000000000ff.ics");
    expect([velho.status(), desconhecido.status()]).toEqual([404, 404]);
    expect(await velho.text()).toBe(await desconhecido.text());
  });

  test("troca do link falha", async ({ page, request }) => {
    const { s, token } = await abrir(page);
    await page.route("**/perfil", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
    await s.getByRole("button", { name: "Gerar novo link" }).click();
    await page.getByRole("dialog", { name: "Gerar novo link?" }).getByRole("button", { name: "Gerar", exact: true }).click();
    await expect(s.getByRole("status")).toHaveText("Não deu para completar agora. Tente de novo.");
    expect((await request.get(`/api/agenda/${token}.ics`)).status()).toBe(200);
  });

  test("troca do link falha no banco", async ({ page, request }) => {
    const { s, token } = await abrir(page);
    // O banco recusa a escrita: a action responde { ok: false } em vez de cair na rede.
    await db.$executeRawUnsafe(
      `CREATE FUNCTION e2e_recusa() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'e2e'; END $$`,
    );
    try {
      await db.$executeRawUnsafe(
        `CREATE TRIGGER e2e_recusa BEFORE UPDATE ON "User" FOR EACH ROW EXECUTE FUNCTION e2e_recusa()`,
      );
      await s.getByRole("button", { name: "Gerar novo link" }).click();
      await page.getByRole("dialog", { name: "Gerar novo link?" }).getByRole("button", { name: "Gerar", exact: true }).click();
      await expect(s.getByRole("status")).toHaveText("Não deu para completar agora. Tente de novo.");
    } finally {
      await db.$executeRawUnsafe(`DROP FUNCTION e2e_recusa() CASCADE`);
    }
    expect((await pessoa("voluntario")).calendarToken).toBe(token);
    expect((await request.get(`/api/agenda/${token}.ics`)).status()).toBe(200);
  });
});
