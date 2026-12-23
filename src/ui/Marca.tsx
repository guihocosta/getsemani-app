import { cn } from "./cn";

const PROPORCAO = { width: 355, height: 234 };

// Marca "get": azul sobre fundo claro, branca sobre fundo escuro. A troca e por
// CSS (dark:) para acompanhar o script de tema antes da hidratacao. A igreja
// pede 100 px de largura nas artes; no menu ela e menor para nao disputar com o
// titulo da tela (AD-020).
export function Marca({ alt = "", className }: { alt?: string; className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG oficial, nada a otimizar */}
      <img src="/logo/get-azul.svg" alt={alt} {...PROPORCAO} className={cn("h-auto dark:hidden", className)} />
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG oficial, nada a otimizar */}
      <img src="/logo/get-branco.svg" alt={alt} {...PROPORCAO} className={cn("hidden h-auto dark:block", className)} />
    </>
  );
}
