import type { ReactNode } from "react";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Badge";
import { MinistryMark } from "@/ui/MinistryMark";
import { dateParts } from "@/lib/time";
import { OccurrenceLinks } from "./OccurrenceLinks";
import type { UpcomingItem } from "@/modules/scheduling/services/getMySchedule";

// O card de escala dos quatro grupos do Inicio: o dia primeiro, depois a funcao.
// `children` e a acao principal do grupo; `footer` fica a direita dos atalhos.
export function EscalaCard({
  item,
  badges = [],
  children,
  footer,
}: {
  item: UpcomingItem;
  badges?: string[];
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const { day, month, weekday, time } = dateParts(item.date);
  return (
    <Card data-testid="card-escala" className="flex h-full flex-col">
      <div className="flex items-center gap-4">
        <p data-testid="card-dia" className="w-14 shrink-0 text-center">
          <span className="font-title block text-[32px] leading-none tracking-normal! text-text">{day}</span>
          <span className="mt-[7px] block pl-[0.16em] text-[10px] font-bold leading-none tracking-[0.16em] text-text-muted">
            {month}
          </span>
        </p>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="text-lg font-medium leading-[1.3] text-text">{item.role}</p>
          <p className="text-sm leading-normal text-text-muted">
            <MinistryMark color={item.ministryColor} className="mr-2" />
            {item.ministry} · {weekday}, {time}
          </p>
          {badges.length > 0 && (
            <p className="mt-2 flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <Badge key={b}>{b}</Badge>
              ))}
            </p>
          )}
        </div>
      </div>

      {children && <div className="mt-[18px]">{children}</div>}

      <div className="mt-auto">
        <div className="-mx-[18px] -mb-[18px] mt-4 flex flex-wrap items-center justify-between gap-x-[22px] border-t border-border px-[18px]">
          <OccurrenceLinks occurrenceId={item.occurrenceId} repertoireEnabled={item.repertoireEnabled} />
          {footer}
        </div>
      </div>
    </Card>
  );
}
