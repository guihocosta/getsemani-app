import { cn } from "./cn";

// Quadradinho na cor do ministerio, ao lado do nome dele.
export function MinistryMark({ color, className }: { color: string; className?: string }) {
  return (
    <span
      data-testid="cor-ministerio"
      aria-hidden
      className={cn("inline-block h-[9px] w-[9px] shrink-0 rounded-[3px]", className)}
      style={{ backgroundColor: color }}
    />
  );
}
