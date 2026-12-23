"use client";

import { useState, useTransition } from "react";
import { Button } from "@/ui/Button";
import { useConfirm } from "@/ui/ConfirmDialog";
import { CancelSwapButton } from "./CancelSwapButton";
import { EscalaCard } from "./EscalaCard";
import { confirmAllocationAction, declineAllocationAction } from "./respondAllocationActions";
import type { UpcomingItem } from "@/modules/scheduling/services/getMySchedule";

export function PendingConfirmationsCard({ items }: { items: UpcomingItem[] }) {
  const [active, setActive] = useState(0);
  const [pending, start] = useTransition();
  const { confirm, dialog } = useConfirm();

  if (!items || items.length === 0) return null;

  // Garantir que o índice ativo não ultrapasse caso a lista diminua
  const safeActive = Math.min(active, items.length - 1);

  async function decline(allocationId: string) {
    const ok = await confirm({
      title: "Recusar esta escala?",
      description: "A vaga volta a ficar aberta pros outros voluntários do ministério e o líder é avisado.",
      confirmLabel: "Recusar",
      tone: "danger",
    });
    if (ok) {
      start(async () => {
        await declineAllocationAction(allocationId);
        if (safeActive > 0 && safeActive === items.length - 1) {
          setActive(safeActive - 1);
        }
      });
    }
  }

  return (
    <div data-testid="grupo-escalado" className="mb-[26px]">
      {dialog}
      <div className="flex items-center justify-between mb-3">
        <h2 className="eyebrow">Você foi escalado!</h2>
        {items.length > 1 && (
          <span className="eyebrow lg:hidden pr-1 font-medium! tracking-normal!">
            {safeActive + 1} de {items.length}
          </span>
        )}
      </div>

      <div 
        className="flex overflow-x-auto snap-x snap-mandatory pb-1 gap-4 [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-2"
        style={{ scrollbarWidth: "none" }}
        onScroll={(e) => {
          const el = e.currentTarget;
          const index = Math.round(el.scrollLeft / el.offsetWidth);
          setActive(Math.min(items.length - 1, Math.max(0, index)));
        }}
      >
        {items.map((item) => (
          <div key={item.allocationId} className="w-full shrink-0 snap-center lg:only:col-span-2">
            <EscalaCard
              item={item}
              badges={["Aguardando confirmação", ...(item.hasSwapOpen ? ["troca pedida"] : [])]}
              footer={
                item.hasSwapOpen && item.swapRequestId && <CancelSwapButton swapRequestId={item.swapRequestId} />
              }
            >
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="secondary"
                  disabled={pending}
                  onClick={() => decline(item.allocationId)}
                >
                  Não posso
                </Button>
                <Button
                  variant="primary"
                  disabled={pending}
                  onClick={() => start(() => confirmAllocationAction(item.allocationId))}
                >
                  Confirmar
                </Button>
              </div>
            </EscalaCard>
          </div>
        ))}
      </div>
    </div>
  );
}
