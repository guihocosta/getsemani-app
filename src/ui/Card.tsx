import { cn } from "./cn";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card p-[18px] bg-surface",
        // No escuro o tom ja separa do fundo; no claro o contorno faz esse papel.
        "shadow-[inset_0_0_0_1px_var(--color-border)] dark:shadow-none",
        className,
      )}
      {...props}
    />
  );
}
