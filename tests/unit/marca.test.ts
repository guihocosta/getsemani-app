import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");

function bloco(inicio: string): string {
  const de = css.indexOf(inicio);
  expect(de).toBeGreaterThanOrEqual(0);
  return css.slice(de, css.indexOf("}", de));
}

function token(blocoCss: string, nome: string): string | undefined {
  return blocoCss.match(new RegExp(`--color-${nome}:\\s*(#[0-9a-fA-F]{6})`))?.[1].toLowerCase();
}

const CLARO = bloco("@theme");
const ESCURO = bloco(".dark {");

function varrer(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return nome === "fonts" ? [] : varrer(caminho);
    return /\.(tsx?|css|html|js|webmanifest)$/.test(nome) ? [caminho] : [];
  });
}

const FONTES = ["app", "src", "public"].flatMap(varrer);

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

describe("marca", () => {
  it.each([
    ["bg", "#0d0d0d"],
    ["surface", "#17181c"],
    ["border", "#2a2d34"],
    ["text", "#f3f8fe"],
    ["text-muted", "#8c929c"],
    ["primary", "#0393fb"],
    ["accent-soft", "#051338"],
    ["danger", "#e0605a"],
  ])("tokens escuro: %s", (nome, valor) => {
    expect(token(ESCURO, nome)).toBe(valor);
  });

  it.each([
    ["bg", "#fafafa"],
    ["surface", "#ffffff"],
    ["text", "#0d0d0d"],
    ["text-muted", "#3a3e48"],
    ["primary", "#1b22a7"],
    ["danger", "#c62f2f"],
  ])("tokens claro: %s", (nome, valor) => {
    expect(token(CLARO, nome)).toBe(valor);
  });

  it("preenchimento usa brand nos dois temas", () => {
    expect(token(CLARO, "brand")).toBe("#4260e6");
    expect(token(CLARO, "brand-hover")).toBe("#1b22a7");
    // Sem sobrescrever no escuro: o azul da marca e o mesmo nos dois temas.
    expect(token(ESCURO, "brand")).toBeUndefined();
    expect(token(ESCURO, "brand-hover")).toBeUndefined();
    const errados = FONTES.filter((f) => /bg-primary\s[^"`]*text-white|text-white[^"`]*\sbg-primary\b(?!\/)/.test(readFileSync(f, "utf8")));
    expect(errados).toEqual([]);
    expect(readFileSync("src/ui/Button.tsx", "utf8")).toContain("bg-brand text-white hover:bg-brand-hover");
  });

  const PARES = [
    ["primary", "surface"],
    ["primary", "bg"],
    ["primary", "accent-soft"],
    ["text-muted", "surface"],
    ["text-muted", "surface-2"],
    ["text-muted", "bg"],
    ["danger", "surface"],
    ["danger", "bg"],
  ];
  it.each(
    PARES.flatMap(([frente, fundo]) => [
      [frente, fundo, "claro", CLARO],
      [frente, fundo, "escuro", ESCURO],
    ]),
  )("contraste: %s sobre %s no %s", (frente, fundo, _tema, bloco) => {
    expect(contraste(token(bloco, frente)!, token(bloco, fundo)!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["brand", "brand-hover", "danger-fill"])("contraste: branco sobre %s", (fundo) => {
    expect(contraste("#ffffff", token(CLARO, fundo)!)).toBeGreaterThanOrEqual(4.5);
  });

  it("contraste: tint com texto azul usa accent-soft", () => {
    expect(FONTES.filter((f) => readFileSync(f, "utf8").includes("bg-primary/10"))).toEqual([]);
  });

  it.each([
    "#2a78cd",
    "#164f94",
    "#308ef0",
    "#141518",
    "#f4f6f9",
    "#4f46e5",
    "#6366f1",
    "#6d28d9",
    "#020617",
    "rgba(79,70,229",
    "rgba(48,142,240",
    "indigo-",
  ])("sem cor antiga: %s", (cor) => {
    const achados = FONTES.filter((f) => readFileSync(f, "utf8").toLowerCase().includes(cor));
    expect(achados).toEqual([]);
  });

  it("sem text-success", () => {
    expect(FONTES.filter((f) => readFileSync(f, "utf8").includes("text-success"))).toEqual([]);
  });

  it("cor padrao de ministerio e so padrao", () => {
    expect(readFileSync("app/(app)/admin/ministerios/CreateMinistryForm.tsx", "utf8")).toContain('defaultValue="#4260e6"');
    expect(readFileSync("app/(app)/admin/ministerios/EditMinistryForm.tsx", "utf8")).toContain('defaultValue={color ?? "#4260e6"}');
    expect(readFileSync("app/(app)/admin/ministerios/MinistryCard.tsx", "utf8")).toContain('m.color ?? "#4260e6"');
  });

  it("licenca da fonte", () => {
    // AD-011: a licenca da Monument nao cobre entregar o arquivo ao navegador.
    const arquivos = readdirSync("public", { recursive: true }).map(String);
    expect(arquivos.filter((f) => /monument/i.test(f))).toEqual([]);
    expect(readdirSync("public/fonts")).toEqual(expect.arrayContaining(["Archivo-Expanded.woff2", "Archivo-OFL.txt"]));
    const licenca = readFileSync("public/fonts/Archivo-OFL.txt", "utf8");
    expect(licenca).toContain("Archivo Project Authors");
    expect(licenca).toContain("SIL OPEN FONT LICENSE Version 1.1");
  });

  it("preto fora do app", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest.background_color).toBe("#0d0d0d");
    expect(manifest.theme_color).toBe("#0d0d0d");

    const offline = readFileSync("public/offline.html", "utf8");
    expect(offline).toContain("background: #0d0d0d");

    const erro = readFileSync("app/global-error.tsx", "utf8");
    expect(erro).toContain('import "./globals.css"');
    expect(erro).toContain('className="dark"');
    expect(erro).toContain("bg-brand");
    expect(erro).not.toMatch(/slate-|bg-white/);

    for (const arquivo of ["app/layout.tsx", "src/ui/ThemeToggle.tsx"]) {
      expect(readFileSync(arquivo, "utf8")).toContain('dark ? "#0d0d0d" : "#fafafa"');
    }
  });

  it("sem simbolo antigo", () => {
    expect(readdirSync("public/logo").filter((f) => /simbolo/i.test(f))).toEqual([]);
    expect(FONTES.filter((f) => /simbolo-(azul|branco)|<Simbolo/.test(readFileSync(f, "utf8")))).toEqual([]);
  });

  it.each([
    "app/layout.tsx",
    "app/(app)/InstallGuide.tsx",
    "app/(app)/PushRegister.tsx",
    "app/api/push/test/route.ts",
    "src/ui/AppShell.tsx",
    "public/manifest.webmanifest",
    "public/offline.html",
    "public/sw.js",
  ])("nome com acento: %s", (arquivo) => {
    const texto = readFileSync(arquivo, "utf8");
    expect(texto).toContain("Getsêmani");
    expect(texto).not.toContain("Getsemani");
  });
});
