import { test, expect } from "./harness/fixtures";
import type { Locator, Page } from "@playwright/test";

const CELULAR = { width: 390, height: 844 };
const cards = (page: Page) => page.getByTestId("card-escala");

const DO_MENU = [
  "/",
  "/vagas",
  "/escalas?mes=2026-10",
  "/escalas/panorama?mes=2026-10",
  "/indisponibilidade",
  "/avisos",
  "/repertorio",
  "/aniversariantes",
  "/admin?vagasMes=2026-10",
  "/admin/visao-geral",
  "/perfil",
];
const DE_GESTAO = ["/admin/convidados", "/solicitacoes", "/escalas/nova"];

async function abrir(page: Page, rota: string) {
  await page.goto(rota);
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

// O repertorio do seed e vazio: quem cria uma musica apaga no fim.
async function criarMusica(page: Page, titulo: string) {
  await abrir(page, "/repertorio");
  await page.getByRole("button", { name: "Nova música" }).click();
  await page.getByLabel("Título").fill(titulo);
  await page.getByLabel("Classificação").fill("Adoração");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("heading", { name: titulo })).toBeVisible({ timeout: 30_000 });
}

async function excluirMusica(page: Page) {
  await page.getByRole("button", { name: "Excluir música" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Excluir" }).click();
  await expect(page).toHaveURL(/\/repertorio$/, { timeout: 30_000 });
}

const estiloDoTitulo = (h1: Locator) =>
  h1.evaluate((el) => {
    const e = getComputedStyle(el);
    return { fonte: e.fontFamily.split(",")[0].replace(/"/g, ""), largura: e.fontStretch, caixa: e.textTransform };
  });

function luminancia([r, g, b]: number[]) {
  const [a, c, d] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a + 0.7152 * c + 0.0722 * d;
}

test.describe("titulos", () => {
  test.use({ storageState: "tests/e2e/.auth/lider.json", viewport: CELULAR });

  test("titulo em archivo", async ({ page }) => {
    test.setTimeout(300_000);
    for (const rota of DO_MENU) {
      await abrir(page, rota);
      const h1 = page.locator("main h1");
      await expect(h1).toHaveCount(1);
      expect(await estiloDoTitulo(h1), rota).toEqual({ fonte: "Archivo", largura: "125%", caixa: "uppercase" });
      // Archivo de verdade, e nao a reserva da pilha.
      const carregada = await page.evaluate(() =>
        [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Archivo" && f.status === "loaded"),
      );
      expect(carregada, rota).toBe(true);
    }
  });

  for (const width of [320, 360, 375, 390]) test.describe(`${width}`, () => {
    test.use({ viewport: { width, height: 844 } });

    test(`titulo longo a 320 e acima: ${width}`, async ({ page }) => {
      for (const [rota, texto] of [
        ["/aniversariantes", "Aniversariantes"],
        ["/admin/convidados", "Pessoas sem conta"],
      ]) {
        await abrir(page, rota);
        const h1 = page.locator("main h1");
        await expect(h1).toHaveText(texto);
        const medida = await h1.evaluate((el) => {
          const no = el.firstChild!;
          const palavras = [...no.textContent!.matchAll(/\S+/g)].map((m) => {
            const faixa = document.createRange();
            faixa.setStart(no, m.index);
            faixa.setEnd(no, m.index + m[0].length);
            const caixas = [...faixa.getClientRects()];
            return { linhas: new Set(caixas.map((c) => Math.round(c.top))).size, fim: Math.max(...caixas.map((c) => c.right)) };
          });
          return { palavras, limite: el.getBoundingClientRect().right };
        });
        for (const p of medida.palavras) {
          expect(p.linhas, texto).toBe(1);
          expect(p.fim, texto).toBeLessThanOrEqual(medida.limite);
        }
        expect(await sobra(page), texto).toBe(0);
      }
    });
  });

  test("titulo digitado", async ({ page }) => {
    // Passa por tres rotas, e cada uma compila na primeira visita.
    test.setTimeout(120_000);
    await abrir(page, "/");
    await cards(page).first().getByRole("link", { name: "Ver escala" }).click();
    const escala = page.getByRole("heading", { name: "Culto Louvor" });
    await expect(escala).toBeVisible({ timeout: 30_000 });
    expect(await estiloDoTitulo(escala)).toMatchObject({ fonte: "Gotham", caixa: "none" });

    await criarMusica(page, "Grande é o Senhor");
    const musica = page.getByRole("heading", { name: "Grande é o Senhor" });
    expect(await estiloDoTitulo(musica)).toMatchObject({ fonte: "Gotham", caixa: "none" });
    await excluirMusica(page);
  });
});

const sobra = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Links no meio de uma frase ficam de fora: altura de linha e a deles.
const baixos = (raiz: Locator) =>
  raiz.evaluateAll((raizes) =>
    raizes
      .flatMap((r) => [...r.querySelectorAll("button, a[href], summary")])
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0)
      .filter((el) => !(el.tagName === "A" && el.parentElement!.tagName === "P"))
      .filter((el) => el.getBoundingClientRect().height < 43.99)
      .map((el) => `${el.textContent || el.getAttribute("aria-label")}: ${el.getBoundingClientRect().height}`),
  );

test.describe("toque", () => {
  test.use({ viewport: CELULAR });

  test.describe("lider", () => {
    test.use({ storageState: "tests/e2e/.auth/lider.json" });

    test("toque de 44: telas", async ({ page }) => {
      test.setTimeout(300_000);
      for (const rota of [...DO_MENU, ...DE_GESTAO]) {
        await abrir(page, rota);
        expect(await baixos(page.locator("main, nav")), rota).toEqual([]);
      }
    });

    test.describe("web", () => {
      test.use({ viewport: { width: 1280, height: 800 } });
      test("toque de 44: menu lateral", async ({ page }) => {
        await abrir(page, "/");
        expect(await baixos(page.getByRole("navigation", { name: "Menu lateral" }))).toEqual([]);
      });
    });

    test("toque de 44: data, folha e dialogo", async ({ page }) => {
      await abrir(page, "/");
      await page.getByRole("button", { name: "Não posso" }).first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await baixos(page.getByRole("dialog"))).toEqual([]);
      await page.keyboard.press("Escape");
      await cards(page).first().getByRole("link", { name: "Ver escala" }).click();
      await expect(page.getByTestId("data-escala")).toBeVisible({ timeout: 30_000 });
      expect(await baixos(page.locator("main"))).toEqual([]);

      await abrir(page, "/escalas?mes=2026-10");
      await page.getByRole("button", { name: /^18 de outubro/ }).click();
      await page.getByRole("button", { name: /Ana Beatriz Moreira/ }).click();
      await expect(page.getByRole("dialog", { name: "Detalhes" })).toBeVisible();
      expect(await baixos(page.getByRole("dialog"))).toEqual([]);
    });
  });

  test.describe("musica", () => {
    test.use({ storageState: "tests/e2e/.auth/lider.json" });

    test("toque de 44: musica e musicas da escala", async ({ page }) => {
      test.setTimeout(240_000);
      await criarMusica(page, "Santo Pra Sempre");
      await page.getByRole("button", { name: "Nova versão" }).click();
      await page.getByLabel("Nome da versão").fill("Original");
      for (const link of ["letra", "cifra", "áudio", "vídeo"]) {
        await page.getByLabel(`Link d${link === "letra" || link === "cifra" ? "a" : "o"} ${link}`).fill("https://exemplo.test/a");
      }
      await page.getByRole("button", { name: "Salvar" }).click();
      await expect(page.getByRole("button", { name: "Editar versão" })).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('main a[href="https://exemplo.test/a"]')).toHaveCount(4);
      const musica = page.url();
      expect(await baixos(page.locator("main")), "musica").toEqual([]);

      await abrir(page, "/repertorio");
      await expect(page.getByRole("button", { name: "Todas" })).toBeVisible();
      expect(await baixos(page.locator("main")), "repertorio com musica").toEqual([]);

      await abrir(page, "/");
      const escala = await cards(page).first().getByRole("link", { name: "Músicas" }).getAttribute("href");
      await abrir(page, escala!);
      await page.getByLabel("Música para adicionar").selectOption({ index: 1 });
      await page.getByRole("button", { name: "Adicionar" }).click();
      await expect(page.getByRole("button", { name: "Remover da escala" })).toBeVisible({ timeout: 30_000 });
      expect(await baixos(page.locator("main")), "musicas da escala").toEqual([]);

      await abrir(page, musica);
      await excluirMusica(page);
    });
  });

  test.describe("admin", () => {
    test.use({ storageState: "tests/e2e/.auth/admin.json" });

    test("toque de 44: admin", async ({ page }) => {
      test.setTimeout(300_000);
      for (const rota of ["/admin/ministerios", "/admin/pessoas", "/onboarding"]) {
        await abrir(page, rota);
        expect(await baixos(page.locator("main, nav")), rota).toEqual([]);
      }
    });
  });
});

test.describe("largura", () => {
  test.use({ storageState: "tests/e2e/.auth/lider.json" });

  for (const width of [320, 390, 768, 1280]) {
    test.describe(`${width}`, () => {
      test.use({ viewport: { width, height: 844 } });
      test(`sem rolagem horizontal: ${width}`, async ({ page }) => {
        test.setTimeout(300_000);
        for (const rota of [...DO_MENU, ...DE_GESTAO]) {
          await abrir(page, rota);
          expect(await sobra(page), rota).toBe(0);
        }
      });
    });
  }
});

// Pais com overflow que cortam o anel do elemento em foco.
const cortes = (el: Element) => {
  const e = getComputedStyle(el);
  const folga = parseFloat(e.outlineWidth) + parseFloat(e.outlineOffset) - 0.5;
  const c = el.getBoundingClientRect();
  const achados: string[] = [];
  for (let pai = el.parentElement; pai && pai !== document.body; pai = pai.parentElement) {
    const p = getComputedStyle(pai);
    const b = pai.getBoundingClientRect();
    const x = p.overflowX !== "visible" && (c.left - folga < b.left || c.right + folga > b.right);
    const y = p.overflowY !== "visible" && (c.top - folga < b.top || c.bottom + folga > b.bottom);
    if (x || y) achados.push(`${el.textContent} em ${pai.className}`);
  }
  return achados;
};

for (const theme of ["dark", "light"] as const) {
  test.describe(`foco ${theme}`, () => {
    test.use({ theme, storageState: "tests/e2e/.auth/lider.json", viewport: CELULAR });

    test(`anel de foco: ${theme}`, async ({ page }) => {
      const vistos = new Set<string>();
      for (const rota of ["/", "/perfil"]) {
        await abrir(page, rota);
        for (let i = 0; i < 14; i++) {
          await page.keyboard.press("Tab");
          const foco = await page.evaluate(async () => {
            const el = document.activeElement!;
            // transition-colors tambem anima a cor do anel.
            await Promise.all(el.getAnimations().map((a) => a.finished));
            const e = getComputedStyle(el);
            return {
              tag: el.tagName,
              html: el.outerHTML.slice(0, 200),
              estilo: e.outlineStyle,
              largura: parseFloat(e.outlineWidth),
              cor: e.outlineColor,
              primaria: e.getPropertyValue("--color-primary").trim(),
            };
          });
          if (!["A", "BUTTON", "INPUT"].includes(foco.tag)) continue;
          vistos.add(foco.tag);
          expect(foco.estilo, foco.html).toBe("solid");
          expect(foco.largura, foco.tag).toBeGreaterThanOrEqual(2);
          expect(foco.cor, foco.tag).toBe(theme === "dark" ? "rgb(3, 147, 251)" : "rgb(27, 34, 167)");
        }
      }
      expect([...vistos].sort()).toEqual(["A", "BUTTON", "INPUT"]);
    });

    test(`anel de foco inteiro: ${theme}`, async ({ page }) => {
      test.setTimeout(240_000);
      const conferir = async (alvo: Locator, qtd: number) => {
        await expect(alvo).toHaveCount(qtd);
        for (const el of await alvo.all()) {
          // Tecla antes do foco: :focus-visible so vale para quem navega por teclado.
          await page.keyboard.press("Shift");
          await el.focus();
          await expect(el).toHaveCSS("outline-style", "solid");
          expect(await el.evaluate(cortes)).toEqual([]);
        }
      };
      await abrir(page, "/admin/visao-geral");
      await conferir(page.getByRole("link", { name: /^(7 dias|30 dias|Mês atual|90 dias)$/ }), 4);
      await abrir(page, "/escalas/panorama?mes=2026-10");
      await conferir(page.locator("main").getByRole("link", { name: /^(Louvor|Mídia)$/ }), 2);

      await criarMusica(page, "Santo Pra Sempre");
      const musica = page.url();
      await abrir(page, "/repertorio");
      await conferir(page.getByRole("button", { name: /^(Todas|Adoração)$/ }), 2);
      await abrir(page, musica);
      await excluirMusica(page);

      await abrir(page, "/escalas?mes=2026-10");
      await page.getByRole("button", { name: "Mais ações" }).first().click();
      const menu = page.getByRole("button", { name: "Mais ações" }).first().locator("xpath=following-sibling::div");
      await conferir(menu.locator("button:enabled, a"), await menu.locator("button:enabled, a").count());
      expect(await menu.locator("button:enabled, a").count()).toBeGreaterThanOrEqual(4);
    });
  });
}

test.describe("card", () => {
  test.use({ storageState: "tests/e2e/.auth/umCard.json", viewport: CELULAR });

  test("conteudo do card", async ({ page }) => {
    await abrir(page, "/");
    const card = page.getByTestId("grupo-escalado").getByTestId("card-escala");
    const [dia, mes] = await card.getByTestId("card-dia").locator("span").all();
    await expect(dia).toHaveText("18");
    await expect(mes).toHaveText("OUT");
    await expect(card.getByText("Oração", { exact: true })).toBeVisible();
    await expect(card).toContainText("Intercessão · domingo, 18:00");
    const marcador = card.getByTestId("cor-ministerio");
    await expect(marcador).toBeVisible();
    await expect(marcador).toHaveCSS("background-color", "rgb(224, 96, 90)");

    // Mede o texto, nao a caixa: o espacamento de letra sobra a direita do mes.
    const centro = (el: Locator, folga: number) =>
      el.evaluate((e, folga) => {
        const faixa = document.createRange();
        faixa.selectNodeContents(e);
        const c = faixa.getBoundingClientRect();
        return { x: (c.left + c.right - folga) / 2, topo: c.top, pe: c.bottom };
      }, folga);
    const d = await centro(dia, 0);
    const m = await centro(mes, 1.6);
    expect(Math.abs(d.x - m.x)).toBeLessThanOrEqual(1);
    expect(m.topo).toBeGreaterThanOrEqual(d.pe - 1);
  });

  test("mesmo card nos quatro grupos", async ({ page }) => {
    await abrir(page, "/");
    await expect(cards(page)).toHaveCount(4);
    const desenhos = await cards(page).evaluateAll((els) =>
      els.map((el) => {
        const e = getComputedStyle(el);
        const dia = el.querySelector('[data-testid="card-dia"] span')!;
        return {
          largura: Math.round(el.getBoundingClientRect().width),
          raio: e.borderRadius,
          fundo: e.backgroundColor,
          bordaEsquerda: e.borderLeftWidth,
          dia: getComputedStyle(dia).fontSize,
          fonteDoDia: getComputedStyle(dia).fontFamily,
          recuoDoDia: Math.round(dia.getBoundingClientRect().left - el.getBoundingClientRect().left),
          marcadores: el.querySelectorAll('[data-testid="cor-ministerio"]').length,
        };
      }),
    );
    expect(desenhos[0]).toMatchObject({ largura: 358, bordaEsquerda: "0px", dia: "32px", marcadores: 1 });
    for (const d of desenhos) expect(d).toEqual(desenhos[0]);
  });

  test("recusar pede confirmacao", async ({ page }) => {
    await abrir(page, "/");
    const grupo = page.getByTestId("grupo-escalado");
    const dialogo = page.getByRole("dialog", { name: "Recusar esta escala?" });
    await grupo.getByRole("button", { name: "Não posso" }).click();
    await expect(dialogo).toBeVisible();
    await dialogo.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialogo).toBeHidden();
    await expect(grupo.getByTestId("card-escala")).toHaveCount(1);

    await grupo.getByRole("button", { name: "Não posso" }).click();
    await dialogo.getByRole("button", { name: "Recusar" }).click();
    await expect(grupo).toHaveCount(0, { timeout: 20_000 });
  });

  test.describe("320", () => {
    test.use({ viewport: { width: 320, height: 844 } });

    test("nome longo no card", async ({ page }) => {
      await abrir(page, "/");
      // Sem espaco: com espacos o texto quebraria sozinho, e a regra do card nao seria testada.
      const longo = "Intercessãocoordenaçãodeprojeçãonotemplo";
      expect(longo).toHaveLength(40);
      const card = cards(page).last();
      await card.getByText("Oração", { exact: true }).evaluate((el, t) => (el.textContent = t), longo);
      await card.getByText(/Intercessão ·/).evaluate((el, t) => {
        const no = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent!.includes("Intercessão"))!;
        no.textContent = no.textContent!.replace("Intercessão", t);
      }, longo);
      const m = await card.evaluate((el) => {
        const caixa = el.getBoundingClientRect();
        const dia = el.querySelector('[data-testid="card-dia"]')!;
        const textos = [...dia.nextElementSibling!.querySelectorAll("p")].flatMap((p) => {
          const faixa = document.createRange();
          faixa.selectNodeContents(p);
          return [...faixa.getClientRects()];
        });
        return {
          fimDoDia: dia.getBoundingClientRect().right,
          esquerda: Math.min(...textos.map((c) => c.left)),
          direita: Math.max(...textos.map((c) => c.right)),
          limite: caixa.right - 18,
          cortado: getComputedStyle(el).overflow,
        };
      });
      expect(m.esquerda).toBeGreaterThan(m.fimDoDia);
      expect(m.direita).toBeLessThanOrEqual(m.limite + 0.5);
      expect(m.cortado).toBe("visible");
      expect(await sobra(page)).toBe(0);
    });
  });
});

test.describe("troca", () => {
  test.use({ storageState: "tests/e2e/.auth/varios.json", viewport: CELULAR });

  test("pedir e cancelar troca", async ({ page }) => {
    await abrir(page, "/");
    // Proxima escala: o primeiro card fora dos grupos de pendencia, hoje e depois.
    const card = page
      .getByRole("heading", { name: "Próxima escala" })
      .locator("xpath=following-sibling::*[1]")
      .getByTestId("card-escala");
    await card.getByRole("button", { name: "Pedir troca" }).click();
    await expect(card.getByText("troca pedida")).toBeVisible({ timeout: 20_000 });
    await expect(card.getByRole("button", { name: "Pedir troca" })).toHaveCount(0);

    await card.getByRole("button", { name: "Cancelar troca" }).click();
    await page
      .getByRole("dialog", { name: "Cancelar pedido de troca?" })
      .getByRole("button", { name: "Cancelar troca" })
      .click();
    await expect(card.getByRole("button", { name: "Pedir troca" })).toBeVisible({ timeout: 20_000 });
    await expect(card.getByText("troca pedida")).toHaveCount(0);
  });
});

test.describe("escalas", () => {
  test.use({ storageState: "tests/e2e/.auth/lider.json", viewport: CELULAR });

  test("hora no card da data", async ({ page }) => {
    await abrir(page, "/escalas?mes=2026-10");
    const card = page.getByTestId("cartao-data");
    const hora = card.getByTestId("card-hora");
    await expect(hora).toHaveText("18:00");
    const nome = card.getByText("Culto Louvor", { exact: true });
    const ministerio = card.getByText("Louvor", { exact: true });
    await expect(ministerio).toBeVisible();
    await expect(card.getByTestId("cor-ministerio")).toHaveCSS("background-color", "rgb(66, 96, 230)");
    await expect(card).not.toContainText("Louvor · Culto Louvor");
    await expect(card).not.toContainText("15 de out");
    const [h, n] = [(await hora.boundingBox())!, (await nome.boundingBox())!];
    expect(h.x + h.width).toBeLessThan(n.x);
  });

  test("copiar para whatsapp", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await abrir(page, "/escalas?mes=2026-10");
    await page.getByRole("button", { name: "Mais ações" }).click();
    await page.getByRole("button", { name: "Copiar p/ WhatsApp" }).click();
    await expect(page.getByRole("button", { name: "Copiado!" })).toBeVisible();
    const texto = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, "");
    expect(texto.startsWith("*Louvor · Culto Louvor*\n")).toBe(true);
    expect(texto).toContain("15 de out · 18:00");
    expect(texto).toContain("- Bateria: Lia Lider\n- Teclado: João Pedro Almeida\n- Violão: — vaga aberta\n- Vocal: Lia Lider");
  });

  test("vaga, menu e dia", async ({ page }) => {
    await abrir(page, "/escalas?mes=2026-10");
    await page.getByRole("button", { name: /João Pedro Almeida/ }).click();
    const folha = page.getByRole("dialog", { name: "Detalhes" });
    await expect(folha).toBeVisible();
    await folha.getByRole("button", { name: "Fechar" }).click();
    await expect(folha).toBeHidden();

    await page.getByRole("button", { name: "Mais ações" }).click();
    await page.getByRole("button", { name: "Mudar horário" }).click();
    await expect(page.getByRole("dialog", { name: "Mudar horário" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: /^18 de outubro/ }).click();
    await expect(page.getByRole("heading", { name: "domingo, 18 de outubro" })).toBeVisible();
    await expect(page.getByTestId("cartao-data")).toContainText("Ana Beatriz Moreira");

    await page.getByRole("button", { name: "Próximo mês" }).click();
    await expect(page.getByText("Novembro 2026")).toBeVisible();
    await page.getByRole("button", { name: "Mês anterior" }).click();
    await expect(page.getByText("Outubro 2026")).toBeVisible();
  });
});

test.describe("entrada", () => {
  test.use({ storageState: { cookies: [], origins: [] }, viewport: CELULAR });

  test("login igual nos dois temas", async ({ page }) => {
    const fotos: Buffer[] = [];
    for (const tema of ["light", "dark"]) {
      // Roda depois do script do fixture, que grava o tema claro.
      await page.addInitScript((t) => localStorage.setItem("theme", t), tema);
      await page.goto("/login");
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(tema === "dark");
      fotos.push(await page.screenshot());
    }
    expect(fotos[0].equals(fotos[1])).toBe(true);
    await page.getByRole("button", { name: "Entrar com Google" }).click({ trial: true });
  });

  test("erro no login", async ({ page }) => {
    await page.goto("/login?error=auth&ref=a1b2c3");
    const erro = page.getByText("Não deu para entrar. Tente de novo.");
    await expect(erro).toContainText("cód. a1b2c3");
    const [e, b] = [
      (await erro.boundingBox())!,
      (await page.getByRole("button", { name: "Entrar com Google" }).boundingBox())!,
    ];
    expect(e.y + e.height).toBeLessThanOrEqual(b.y);

    const cor = await erro.evaluate((el) => getComputedStyle(el).color.match(/\d+/g)!.map(Number));
    // Fundo real, com luz e padrao: o pixel mais claro da faixa, com o texto escondido.
    await erro.evaluate((el) => (el.style.visibility = "hidden"));
    const png = (await page.screenshot({ clip: e })).toString("base64");
    const claro = await page.evaluate(async (png) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const tela = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
      const ctx = tela.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, img.width, img.height).data;
      let maior = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] + d[i + 1] + d[i + 2] > maior[0] + maior[1] + maior[2]) maior = [d[i], d[i + 1], d[i + 2]];
      }
      return maior;
    }, png);
    expect((luminancia(cor) + 0.05) / (luminancia(claro) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  test("luz so no login e no inicio: login", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByTestId("luz")).toHaveCount(1);
    await expect(page.getByTestId("luz")).toHaveCSS("pointer-events", "none");
  });

  test("icone do app", async ({ page }) => {
    await page.goto("/login");
    for (const [arquivo, tamanho] of [
      ["/icons/icon-192.png", 192],
      ["/icons/icon-512.png", 512],
      ["/apple-touch-icon.png", 180],
    ] as const) {
      const p = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const n = img.naturalWidth;
        const tela = Object.assign(document.createElement("canvas"), { width: n, height: img.naturalHeight });
        const ctx = tela.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const em = (x: number, y: number) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3);
        const d = ctx.getImageData(0, 0, n, n).data;
        let brancos = 0;
        let foraDoCirculo = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i] < 200) continue;
          brancos++;
          const x = (i / 4) % n;
          const y = Math.floor(i / 4 / n);
          // Icone maskable: o sistema so garante o circulo de 80%.
          if (Math.hypot(x - n / 2, y - n / 2) > n * 0.4) foraDoCirculo++;
        }
        return { w: n, h: img.naturalHeight, pe: em(1, n - 2), topo: em(n - 2, 1), brancos: brancos / (n * n), foraDoCirculo };
      }, arquivo);
      expect([p.w, p.h], arquivo).toEqual([tamanho, tamanho]);
      [0x13, 0x39, 0xf9].forEach((v, i) => expect(Math.abs(p.pe[i] - v), arquivo).toBeLessThanOrEqual(4));
      [0x03, 0x93, 0xfb].forEach((v, i) => expect(Math.abs(p.topo[i] - v), arquivo).toBeLessThanOrEqual(4));
      expect(p.brancos, arquivo).toBeGreaterThan(0.08);
      expect(p.brancos, arquivo).toBeLessThan(0.3);
      expect(p.foraDoCirculo, arquivo).toBe(0);
    }
  });
});

test.describe("luz no app", () => {
  test.use({ theme: "dark", storageState: "tests/e2e/.auth/lider.json", viewport: CELULAR });

  test("luz so no login e no inicio: app", async ({ page }) => {
    test.setTimeout(300_000);
    for (const rota of [...DO_MENU, ...DE_GESTAO]) {
      await abrir(page, rota);
      await expect(page.getByTestId("luz"), rota).toHaveCount(rota === "/" ? 1 : 0);
    }
    await abrir(page, "/");
    await expect(page.getByTestId("luz")).toHaveCSS("pointer-events", "none");
    const solicitacoes = page.getByRole("link", { name: /Solicitações/ }).locator("> div");
    await expect(solicitacoes).toHaveCSS("background-color", "rgb(23, 24, 28)");
    // O link cruza a area da luz: o toque precisa cair nele.
    const c = (await solicitacoes.boundingBox())!;
    const luz = (await page.getByTestId("luz").boundingBox())!;
    expect(c.y).toBeLessThan(luz.y + luz.height);
    await page.mouse.click(c.x + c.width - 60, c.y + 10);
    await expect(page).toHaveURL(/\/solicitacoes$/, { timeout: 20_000 });
  });
});
