import { cn } from "./cn";
import type { HTMLAttributes } from "react";

type Tone = "info" | "muted" | "danger";

const tones: Record<Tone, string> = {
  info: "bg-accent-soft text-primary",
  muted: "bg-surface-2 text-text-muted",
  danger: "bg-danger/10 text-danger",
};

export function Badge({
  tone = "info",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-block first-letter:uppercase rounded-full px-2.5 py-[7px] text-[10px] leading-none font-bold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
