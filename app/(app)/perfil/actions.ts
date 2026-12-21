"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateProfile } from "@/modules/identity/services/updateProfile";
import { regenerateOwnCalendarToken } from "@/modules/identity/services/calendarLink";
import { setOwnSkill } from "@/modules/ministries/services/userSkills";
import { createSupabaseServer } from "@/lib/supabase/server";
import { handleActionError, type ActionCode } from "@/lib/actionError";

// Devolve o codigo em vez de lancar: mensagem de erro lancada por Server Action
// nao chega ao client em producao.
export async function updateProfileAction(params: {
  name: string;
  phone?: string;
  birthDate?: string;
}): Promise<{ ok: true } | { ok: false; code: ActionCode; ref: string }> {
  try {
    await updateProfile(params);
    revalidatePath("/perfil");
    revalidatePath("/aniversariantes");
    revalidatePath("/");
    return { ok: true };
  } catch (e) {
    return handleActionError("perfil.updateProfile", e);
  }
}

export async function setOwnSkillAction(
  roleId: string,
  enabled: boolean,
): Promise<{ ok: true } | { ok: false; code: ActionCode; ref: string }> {
  try {
    await setOwnSkill({ roleId, enabled });
    revalidatePath("/perfil");
    return { ok: true };
  } catch (e) {
    return handleActionError("perfil.setOwnSkill", e, { roleId, enabled });
  }
}

// Sem parametro de proposito: so troca o link de quem esta logado.
export async function regenerateCalendarLinkAction(): Promise<
  { ok: true } | { ok: false; code: ActionCode; ref: string }
> {
  try {
    await regenerateOwnCalendarToken();
    revalidatePath("/perfil");
    return { ok: true };
  } catch (e) {
    return handleActionError("perfil.regenerateCalendarLink", e);
  }
}

// Ultima escapatoria manual: se a sessao ficar num estado ruim, sair permite
// entrar de novo do zero em vez de ficar preso sem nenhuma acao possivel.
export async function signOutAction() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/login");
}
