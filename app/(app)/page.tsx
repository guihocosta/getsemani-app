import { redirect } from "next/navigation";
import Link from "next/link";
import { Cake, ChevronRight, Megaphone, Music } from "lucide-react";
import { requireUser, isLeaderOfAny } from "@/modules/identity/services/authz";
import { visibleMinistryIds, pendingMembershipCount } from "@/modules/identity/services/memberships";
import { repertoireMinistries } from "@/modules/ministries/services/modules";
import { listPinnedAnnouncements } from "@/modules/announcements/services/announcements";
import { listBirthdays } from "@/modules/identity/services/birthdays";
import { isBirthdayToday } from "@/modules/identity/domain/birthday";
import { prisma } from "@/lib/prisma";
import { getMySchedule } from "@/modules/scheduling/services/getMySchedule";
import { Card } from "@/ui/Card";
import { EmptyState } from "@/ui/EmptyState";
import { NavRow } from "@/ui/NavRow";
import { dateKey } from "@/lib/time";
import { homeSections } from "@/modules/scheduling/domain/homeSections";
import { AllocationActions } from "./AllocationActions";
import { EscalaCard } from "./EscalaCard";
import { UpcomingCarousel } from "./UpcomingCarousel";
import { InstallPopup } from "./InstallPopup";
import { PendingConfirmationsCard } from "./PendingConfirmationsCard";
import { TodayCheckInCard } from "./TodayCheckInCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await requireUser();

  // Tudo aqui so depende de user: uma rodada ao banco em vez de quatro em serie.
  // pendingMembershipCount e cache(): o layout ja pediu o mesmo numero.
  const [activeMembership, isLeader, memberIds, pendingCount] = await Promise.all([
    prisma.membership.findFirst({ where: { userId: user.id, status: "ACTIVE" } }),
    isLeaderOfAny(user.id),
    visibleMinistryIds(user.id, user.isAdmin),
    pendingMembershipCount(user.id, user.isAdmin),
  ]);
  if (!activeMembership) redirect("/onboarding");
  const showGestaoResumo = user.isAdmin || isLeader;

  const todayKey = dateKey(new Date());
  const todayMonth = Number(todayKey.slice(5, 7));
  const [items, repertoire, pinned, birthdays] = await Promise.all([
    getMySchedule(user.id),
    repertoireMinistries(memberIds),
    listPinnedAnnouncements(memberIds),
    listBirthdays(todayMonth, memberIds),
  ]);

  const birthdaysToday = birthdays.filter((b) => isBirthdayToday(b.day, todayMonth, todayKey));
  const { pending: pendingItems, today: todayItems, future: futureItems, showEmpty } = homeSections(items, todayKey);

  return (
    <div>
      <InstallPopup />
      <header className="mb-[22px]">
        <p className="text-sm text-text-muted">Olá,</p>
        <h1 className="mt-3 text-text">{user.name.split(" ")[0]}</h1>
      </header>

      {showGestaoResumo && (
        <Link href="/solicitacoes" className="mb-[26px] block rounded-card">
          <Card className="flex min-h-14 items-center gap-2.5 py-2!">
            <span className="text-[15px] font-medium text-text">Solicitações</span>
            <span className="ml-auto text-right text-sm text-text-muted">
              {pendingCount > 0 ? `${pendingCount} pendente(s)` : "Nenhum pedido pendente"}
            </span>
            <ChevronRight size={18} strokeWidth={1.6} className="shrink-0 text-text" aria-hidden />
          </Card>
        </Link>
      )}

      {pendingItems.length > 0 && <PendingConfirmationsCard items={pendingItems} />}

      {todayItems.length > 0 && <TodayCheckInCard items={todayItems} />}

      {showEmpty && (
        <div className="mb-8">
          <EmptyState
            title="Nenhuma escala próxima"
            subtitle="Quando você for escalado e confirmar, aparecerá aqui."
          />
        </div>
      )}

      {futureItems.length > 0 && (
        <>
          <h2 className="eyebrow mb-3">Próxima escala</h2>
          <div className="mb-[26px]">
            <EscalaCard
              item={futureItems[0]}
              footer={
                <AllocationActions
                  allocationId={futureItems[0].allocationId}
                  status={futureItems[0].status}
                  hasSwapOpen={futureItems[0].hasSwapOpen}
                  swapRequestId={futureItems[0].swapRequestId}
                />
              }
            />
          </div>

          {futureItems.length > 1 && (
            <>
              <h2 className="eyebrow mb-3">Depois</h2>
              <div className="mb-[26px]">
                <UpcomingCarousel items={futureItems.slice(1)} todayKey={todayKey} />
              </div>
            </>
          )}
        </>
      )}

      {pinned.length > 0 && (
        <>
          <h2 className="eyebrow mb-3">Avisos em destaque</h2>
          <ul className="flex flex-col gap-2 mb-4">
            {pinned.map((a) => (
              <li key={a.id}>
                <Link href="/avisos">
                  <Card className="py-3">
                    <p className="eyebrow">{a.ministry}</p>
                    <p className="text-text break-all">{a.title}</p>
                    <p className="text-sm text-text-muted line-clamp-2">{a.body}</p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Card className="mb-8 divide-y divide-border">
        <NavRow href="/avisos" label="Avisos" subtitle="Recados dos seus ministérios" Icon={Megaphone} />
        {repertoire.length > 0 && (
          <NavRow href="/repertorio" label="Repertório" subtitle="Músicas, tons e links" Icon={Music} />
        )}
        <NavRow
          href="/aniversariantes"
          label="Aniversariantes"
          subtitle={
            birthdaysToday.length > 0
              ? `Hoje: ${birthdaysToday.map((b) => b.name.split(" ")[0]).join(", ")}`
              : `${birthdays.length} neste mês`
          }
          Icon={Cake}
        />
      </Card>
    </div>
  );
}
