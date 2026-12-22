"use client";

import { useState, useTransition, useEffect } from "react";
import { Button } from "@/ui/Button";
import { CheckCircle2 } from "lucide-react";
import { checkInAllocationAction } from "./respondAllocationActions";
import { EscalaCard } from "./EscalaCard";
import type { UpcomingItem } from "@/modules/scheduling/services/getMySchedule";

export function TodayCheckInCard({ items }: { items: UpcomingItem[] }) {
  const [active, setActive] = useState(0);
  const [pending, start] = useTransition();

  // Focus on the first item that doesn't have a check-in
  useEffect(() => {
    if (!items || items.length === 0) return;
    const firstPendingIndex = items.findIndex((it) => !it.checkedInAt);
    if (firstPendingIndex !== -1) {
      setActive(firstPendingIndex);
    }
  }, [items]);

  if (!items || items.length === 0) return null;

  const safeActive = Math.min(active, items.length - 1);

  async function checkIn(allocationId: string) {
    start(async () => {
      await checkInAllocationAction(allocationId);
    });
  }

  return (
    <div data-testid="grupo-hoje" className="mb-[26px]">
      <div className="flex items-center justify-between mb-3">
        <h2 className="eyebrow">Sua Escala Hoje</h2>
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
        {items.map((item, idx) => (
          <div key={item.allocationId} className="w-full shrink-0 snap-center lg:only:col-span-2" ref={el => {
            if (el && idx === safeActive && el.parentElement) {
              const container = el.parentElement;
              if (container.scrollLeft !== el.offsetLeft) {
                container.scrollTo({ left: el.offsetLeft, behavior: "smooth" });
              }
            }
          }}>
            <EscalaCard item={item} badges={item.hasSwapOpen ? ["troca pedida"] : []}>
              {item.checkedInAt ? (
                <div className="flex min-h-[50px] items-center justify-center gap-2 text-[15px] font-bold text-text">
                  <CheckCircle2 size={20} className="text-primary" aria-hidden />
                  <span>Check-in feito</span>
                </div>
              ) : (
                <Button
                  variant="primary"
                  disabled={pending}
                  onClick={() => checkIn(item.allocationId)}
                  className="w-full"
                >
                  Fazer Check-in
                </Button>
              )}
            </EscalaCard>
          </div>
        ))}
      </div>
    </div>
  );
}
