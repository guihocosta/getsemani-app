import Link from "next/link";
import { Music, Users } from "lucide-react";

const atalho =
  "min-h-[50px] inline-flex items-center gap-2 text-[13px] font-bold text-text hover:text-primary transition-colors";

// Atalhos de um cartao de escala: a pagina da data e, com repertorio, as musicas.
export function OccurrenceLinks({
  occurrenceId,
  repertoireEnabled,
  showTeam = true,
}: {
  occurrenceId: string;
  repertoireEnabled: boolean;
  showTeam?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-[22px]">
      {showTeam && (
        <Link href={`/escalas/data/${occurrenceId}`} className={atalho}>
          <Users size={18} strokeWidth={1.6} className="text-text-muted" aria-hidden />
          Ver escala
        </Link>
      )}
      {repertoireEnabled && (
        <Link href={`/repertorio/escala/${occurrenceId}`} className={atalho}>
          <Music size={18} strokeWidth={1.6} className="text-text-muted" aria-hidden />
          Músicas
        </Link>
      )}
    </div>
  );
}
