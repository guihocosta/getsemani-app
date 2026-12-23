import { test, expect } from "./harness/fixtures";
import type { Page } from "@playwright/test";

// As imagens .txt em __screens__ sairam do app antes da troca de visual: aqui se
// prova que texto e ordem continuam iguais. Caixa e quebra de linha sao visuais.
async function textos(page: Page, seletor = "main") {
  await page.waitForLoadState("networkidle");
  await expect(page.locator(seletor).last()).not.toContainText("Verificando…", { timeout: 45_000 });
  const bruto = await page.locator(seletor).last().innerText();
  // O codigo do erro muda quando o arquivo muda.
  return bruto.toLowerCase().replace(/código: \d+/, "código: n").replace(/\s+/g, " ").trim().replaceAll(" ", "\n") + "\n";
}

const DA_LIDER = [
  ["vagas", "/vagas"],
  ["panorama", "/escalas/panorama?mes=2026-10"],
  ["agenda", "/indisponibilidade"],
  ["avisos", "/avisos"],
  ["repertorio", "/repertorio"],
  ["aniversariantes", "/aniversariantes"],
  ["gestao", "/admin?vagasMes=2026-10"],
  ["convidados", "/admin/convidados"],
  ["ministerios", "/admin/ministerios"],
  ["solicitacoes", "/solicitacoes"],
  ["perfil", "/perfil"],
  ["nova-escala", "/escalas/nova"],
  ["nao-encontrada", "/repertorio/nao-e-uuid"],
  ["erro", "/escalas/nao-e-uuid/editar"],
] as const;

const DO_ADMIN = [
  ["admin-ministerios", "/admin/ministerios"],
  ["admin-pessoas", "/admin/pessoas"],
  ["admin-boas-vindas", "/onboarding"],
] as const;

test.describe("textos", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test.slow();

  for (const [persona, rotas] of [
    ["lider", DA_LIDER],
    ["admin", DO_ADMIN],
  ] as const) {
    test.describe(persona, () => {
      test.use({ storageState: `tests/e2e/.auth/${persona}.json` });
      for (const [nome, rota] of rotas) {
        test(`textos mantidos: ${nome}`, async ({ page }) => {
          await page.goto(rota);
          await expect(page.locator("main p, main h1").first()).toBeVisible();
          expect(await textos(page)).toMatchSnapshot(`textos-${nome}.txt`);
        });
      }
    });
  }

  test.describe("folhas", () => {
    test.use({ storageState: "tests/e2e/.auth/lider.json" });

    test("textos mantidos: folha da vaga", async ({ page }) => {
      await page.goto("/escalas?mes=2026-10");
      await page.getByRole("button", { name: /^18 de outubro/ }).click();
      await page.getByRole("button", { name: /Ana Beatriz Moreira/ }).click();
      await expect(page.getByRole("dialog", { name: "Detalhes" })).toBeVisible();
      expect(await textos(page, '[role="dialog"]')).toMatchSnapshot("textos-folha-vaga.txt");
    });

    test("textos mantidos: recusar", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Não posso" }).first().click();
      await expect(page.getByRole("dialog", { name: "Recusar esta escala?" })).toBeVisible();
      expect(await textos(page, '[role="dialog"]')).toMatchSnapshot("textos-recusar.txt");
    });
  });
});
