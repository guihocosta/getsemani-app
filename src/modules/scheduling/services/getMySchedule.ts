import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/time";
import { ministryColor } from "@/modules/ministries/domain/color";
import type { AllocationStatus } from "@prisma/client";

export type UpcomingItem = {
  allocationId: string;
  occurrenceId: string;
  repertoireEnabled: boolean;
  date: Date;
  durationMin: number;
  ministry: string;
  ministryColor: string;
  role: string;
  hasSwapOpen: boolean;
  swapRequestId: string | null;
  status: AllocationStatus;
  checkedInAt: Date | null;
};

// Proximas escalas do usuario (ocorrencias ativas, futuras), ordem cronologica.
export async function getMySchedule(userId: string, from = startOfDay(new Date())): Promise<UpcomingItem[]> {
  const allocs = await prisma.allocation.findMany({
    where: {
      userId,
      slot: { occurrence: { status: "ACTIVE", published: true, date: { gte: from } } },
    },
    include: {
      swapRequest: true,
      slot: {
        include: {
          role: true,
          occurrence: { include: { schedule: { include: { ministry: true } } } },
        },
      },
    },
  });

  return allocs
    .map((a) => ({
      allocationId: a.id,
      occurrenceId: a.slot.occurrenceId,
      repertoireEnabled: a.slot.occurrence.schedule.ministry.repertoireEnabled,
      date: a.slot.occurrence.date,
      durationMin: a.slot.occurrence.schedule.durationMin,
      ministry: a.slot.occurrence.schedule.ministry.name,
      ministryColor: ministryColor(a.slot.occurrence.schedule.ministry.color),
      role: a.slot.role.name,
      hasSwapOpen: a.swapRequest?.status === "OPEN",
      swapRequestId: a.swapRequest?.status === "OPEN" ? a.swapRequest.id : null,
      status: a.status,
      checkedInAt: a.checkedInAt,
    }))
    // Duas funcoes na mesma data: sem o desempate a ordem vinha do banco e mudava a cada visita.
    .sort((x, y) => x.date.getTime() - y.date.getTime() || x.role.localeCompare(y.role, "pt-BR"));
}
