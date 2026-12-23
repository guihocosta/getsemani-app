"use client";

import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  secondary: "bg-transparent text-text border border-border hover:bg-surface-2",
  ghost: "bg-transparent text-text-muted hover:text-text hover:bg-surface-2",
  danger: "bg-transparent text-danger hover:bg-danger/10",
};

// Mesmo visual do Button, para <a> que leva para fora do app.
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 min-h-11 rounded-full px-5 py-3 text-[15px] leading-[26px] font-bold",
    "transition-[color,background-color,scale] duration-150 hover:scale-[1.01] active:scale-[0.98]",
    "disabled:opacity-40 disabled:pointer-events-none",
    styles[variant] ?? styles.primary,
    className,
  );
}

// Hover/tap em CSS (antes motion.button): o efeito e so escala, e framer-motion
// aqui entrava no bundle de toda tela com botao, inclusive /login.
export function Button({
  variant = "primary",
  tone,
  className,
  ...props
}: React.ComponentProps<"button"> & { variant?: Variant; tone?: Variant | "neutral" | string }) {
  const effectiveVariant: Variant = tone === "neutral" ? "secondary" : (tone as Variant) || variant;
  return (
    <button className={buttonClass(effectiveVariant, className)} {...props} />
  );
}
