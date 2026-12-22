import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireUser } from "./authz";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Dono do link da agenda, ou null. Formato checado antes: a coluna e uuid, e um
// texto qualquer viraria erro do banco (500) em vez de "nao encontrado".
export async function findUserIdByCalendarToken(token: string): Promise<string | null> {
  if (!UUID.test(token)) return null;
  const user = await prisma.user.findUnique({ where: { calendarToken: token }, select: { id: true } });
  return user?.id ?? null;
}

export async function getOwnCalendarToken(): Promise<string> {
  const { id } = await requireUser();
  const { calendarToken } = await prisma.user.findUniqueOrThrow({
    where: { id },
    select: { calendarToken: true },
  });
  return calendarToken;
}

// Troca o token da pessoa logada: o link antigo deixa de ter dono na hora.
export async function regenerateOwnCalendarToken(): Promise<void> {
  const { id } = await requireUser();
  await prisma.user.update({
    where: { id },
    data: { calendarToken: randomUUID() },
    select: { id: true },
  });
}
