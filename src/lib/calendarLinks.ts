import type { InstallOS } from "@/lib/platform";

export type CalendarLinks = { https: string; webcal: string; google: string };

// Enderecos do feed da pessoa: o de copiar, o que abre o app de agenda do
// aparelho e o que abre "Adicionar agenda?" no Google.
export function calendarLinks(origin: string, token: string): CalendarLinks {
  const https = `${origin}/api/agenda/${token}.ics`;
  const webcal = https.replace(/^https?:/, "webcal:");
  return { https, webcal, google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}` };
}

export type CalendarOptions = { google: boolean; webcalLabel: string | null; hint: string | null };

// O app do Google Agenda no celular nao assina agenda por link, e tocar no link
// do Google abre o app. Por isso o botao do Google so existe no computador.
export function calendarOptions(os: InstallOS): CalendarOptions {
  if (os === "android") {
    return {
      google: false,
      webcalLabel: null,
      hint: "Abra o Perfil no computador e toque em Adicionar ao Google Agenda. Depois as escalas aparecem no celular.",
    };
  }
  if (os === "ios") {
    return {
      google: false,
      webcalLabel: "Adicionar à agenda do iPhone",
      hint: "Usa Google Agenda? Abra o Perfil no computador e adicione por lá. Depois aparece no celular.",
    };
  }
  return { google: true, webcalLabel: "Adicionar a outro app de agenda", hint: null };
}
