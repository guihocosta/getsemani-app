import { CalendarOff, Moon } from "lucide-react";
import { requireUser } from "@/modules/identity/services/authz";
import { getOwnCalendarToken } from "@/modules/identity/services/calendarLink";
import { listOwnSkillOptions } from "@/modules/ministries/services/userSkills";
import { prisma } from "@/lib/prisma";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Badge";
import { ThemeToggle } from "@/ui/ThemeToggle";
import { ProfileForm } from "./ProfileForm";
import { SkillsSection } from "./SkillsSection";
import { CalendarSection } from "./CalendarSection";
import { InstallSection } from "./InstallSection";
import { SignOutButton } from "./SignOutButton";
import { NavRow } from "@/ui/NavRow";
import { PushRegister } from "../PushRegister";
import { MinistryRequestButton } from "../onboarding/MinistryRequestButton";

export const dynamic = "force-dynamic";

const STATUS_LABEL = { ACTIVE: "Ativo", PENDING: "Aguardando aprovação" } as const;

export default async function PerfilPage() {
  const user = await requireUser();

  const [skillOptions, calendarToken] = await Promise.all([listOwnSkillOptions(user.id), getOwnCalendarToken()]);

  const memberships = await prisma.membership.findMany({
    where: { userId: user.id },
    include: { ministry: true },
    orderBy: { ministry: { name: "asc" } },
  });

  const memberMinistryIds = new Set(memberships.map((m) => m.ministryId));
  const otherMinistries = await prisma.ministry.findMany({
    where: { id: { notIn: [...memberMinistryIds] } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl text-text">Perfil</h1>
      </header>

      <h2 className="eyebrow mb-3">Seus dados</h2>
      <Card className="mb-6 divide-y divide-border">
        <div className="pb-4">
          <ProfileForm
            name={user.name}
            phone={user.phone ?? ""}
            birthDate={user.birthDate?.toISOString().slice(0, 10) ?? ""}
          />
        </div>
        <NavRow
          href="/indisponibilidade"
          label="Agenda"
          subtitle="Marcar dias e horários indisponíveis"
          Icon={CalendarOff}
        />
      </Card>

      <h2 className="eyebrow mb-3">Minhas funções</h2>
      <Card className="mb-6">
        <SkillsSection options={skillOptions} />
      </Card>

      <h2 className="eyebrow mb-3">Meus ministérios</h2>
      <Card className="mb-6">
        {memberships.length === 0 ? (
          <p className="text-sm text-text-muted">Você ainda não participa de nenhum ministério.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {memberships.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-text">{m.ministry.name}</span>
                <Badge tone={m.status === "ACTIVE" ? "info" : "muted"} className="text-[10px]">
                  {STATUS_LABEL[m.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {otherMinistries.length > 0 && (
        <>
          <h2 className="eyebrow mb-3">Outros ministérios</h2>
          <ul className="flex flex-col gap-3 mb-6">
            {otherMinistries.map((ministry) => (
              <li key={ministry.id}>
                <Card className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-text">{ministry.name}</p>
                    {ministry.description && (
                      <p className="text-sm text-text-muted">{ministry.description}</p>
                    )}
                  </div>
                  <MinistryRequestButton ministryId={ministry.id} status={null} />
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="eyebrow mb-3">Escalas na sua agenda</h2>
      <div className="mb-6">
        <CalendarSection token={calendarToken} />
      </div>

      <h2 className="eyebrow mb-3">Notificações</h2>
      <div className="mb-6">
        <PushRegister />
      </div>

      <h2 className="eyebrow mb-3">Aparência</h2>
      <Card className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent-soft ring-1 ring-primary/20 flex items-center justify-center text-primary">
            <Moon size={18} strokeWidth={1.8} />
          </div>
          <p className="text-sm text-text">Tema claro/escuro</p>
        </div>
        <ThemeToggle />
      </Card>

      <h2 className="eyebrow mb-3">Instalar</h2>
      <div className="mb-6">
        <InstallSection />
      </div>

      <SignOutButton />
    </div>
  );
}
