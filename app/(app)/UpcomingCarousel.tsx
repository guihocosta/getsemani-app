"use client";

import { useRef, useState } from "react";
import { AllocationActions } from "./AllocationActions";
import { EscalaCard } from "./EscalaCard";
import type { UpcomingItem } from "@/modules/scheduling/services/getMySchedule";

export function UpcomingCarousel({ items }: { items: UpcomingItem[]; todayKey?: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el || items.length === 0) return;
    const cardWidth = el.scrollWidth / items.length;
    const index = Math.round(el.scrollLeft / cardWidth);
    setActive(Math.min(items.length - 1, Math.max(0, index)));
  }

  return (
    <div>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        data-no-swipe
        data-testid="carrossel-depois"
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-2"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((it) => (
          <div key={it.allocationId} className="w-full shrink-0 snap-center lg:only:col-span-2">
            <EscalaCard
              item={it}
              footer={
                <AllocationActions
                  allocationId={it.allocationId}
                  status={it.status}
                  hasSwapOpen={it.hasSwapOpen}
                  swapRequestId={it.swapRequestId}
                />
              }
            />
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <p className="lg:hidden text-center text-xs text-text-muted mt-2">
          {active + 1} de {items.length}
        </p>
      )}
    </div>
  );
}
