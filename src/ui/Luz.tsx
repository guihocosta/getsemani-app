import { cn } from "./cn";

// Luz azul e padrao do g (AD-018): so no login (cheia) e no topo do Inicio.
export function Luz({ cheia = false, className }: { cheia?: boolean; className?: string }) {
  return <div aria-hidden data-testid="luz" className={cn("luz", cheia && "luz-cheia", className)} />;
}
