// Filtro em pilula: preenchido quando ativo. Usado em Visao geral, Panorama e Repertorio.
export function chipClass(active: boolean): string {
  return (
    "inline-flex min-h-11 shrink-0 items-center rounded-full border px-[13px] text-xs font-bold transition-colors " +
    (active ? "border-brand bg-brand text-white" : "border-border text-text-muted hover:text-text")
  );
}
