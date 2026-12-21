"use client";

import { useEffect, useState, useTransition } from "react";
import { CalendarPlus, Check, Link2, RefreshCw } from "lucide-react";
import { Button, buttonClass } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { useConfirm } from "@/ui/ConfirmDialog";
import { MENSAGENS } from "@/lib/actionError";
import { calendarLinks, calendarOptions } from "@/lib/calendarLinks";
import { currentPlatform, type InstallOS } from "@/lib/platform";
import { regenerateCalendarLinkAction } from "./actions";

export function CalendarSection({ token }: { token: string }) {
  // Aparelho e endereco so existem no navegador; ate la nao mostra botao, para
  // o do Google nao piscar no celular, onde ele nao funciona.
  const [device, setDevice] = useState<{ os: InstallOS; origin: string } | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "denied">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    setDevice({ os: currentPlatform().os, origin: window.location.origin });
  }, []);

  if (!device) {
    return (
      <Card>
        <p className="text-sm text-text-muted">Verificando…</p>
      </Card>
    );
  }

  const links = calendarLinks(device.origin, token);
  const options = calendarOptions(device.os);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(links.https);
      setCopy("copied");
    } catch {
      setCopy("denied");
    }
  }

  async function regenerate() {
    const confirmed = await confirm({
      title: "Gerar novo link?",
      description:
        "O link atual para de funcionar. Remova a agenda antiga e adicione de novo com o link novo.",
      confirmLabel: "Gerar",
    });
    if (!confirmed) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await regenerateCalendarLinkAction();
        if (!result.ok) {
          setMessage(MENSAGENS[result.code]);
          return;
        }
        setCopy("idle");
        setMessage("Link novo gerado. Adicione de novo na sua agenda.");
      } catch {
        // rede caiu antes de a action responder
        setMessage(MENSAGENS.UNKNOWN);
      }
    });
  }

  return (
    <Card className="flex flex-col gap-3">
      {options.google && (
        <a href={links.google} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "w-full")}>
          <CalendarPlus size={18} strokeWidth={1.8} />
          Adicionar ao Google Agenda
        </a>
      )}
      {options.webcalLabel && (
        <a href={links.webcal} className={buttonClass(options.google ? "secondary" : "primary", "w-full")}>
          {options.webcalLabel}
        </a>
      )}
      {options.hint && <p className="text-sm text-text">{options.hint}</p>}

      <Button variant="secondary" className="w-full" onClick={copyLink}>
        {copy === "copied" ? <Check size={16} /> : <Link2 size={16} />}
        {copy === "copied" ? "Link copiado" : "Copiar link"}
      </Button>
      {copy === "denied" && (
        <label className="flex flex-col gap-1 text-xs text-text-muted">
          Não deu para copiar. Selecione o link.
          <input
            readOnly
            value={links.https}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm text-text"
          />
        </label>
      )}

      <p className="text-xs text-text-muted">
        O Google pode levar até 24 h para mostrar mudanças. O aviso no app chega na hora.
      </p>

      <Button variant="ghost" className="w-full py-2 text-sm" onClick={regenerate} disabled={pending}>
        <RefreshCw size={16} strokeWidth={1.8} />
        {pending ? "Gerando…" : "Gerar novo link"}
      </Button>
      <p role="status" className="text-sm text-text empty:hidden">
        {message}
      </p>
      {dialog}
    </Card>
  );
}
