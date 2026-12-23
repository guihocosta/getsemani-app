import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/identity/services/authz";
import { Luz } from "@/ui/Luz";
import { Marca } from "@/ui/Marca";
import { LoginForm } from "./LoginForm";

const ERROR_LABEL: Record<string, string> = {
  auth: "Não deu para entrar. Tente de novo.",
  falha: "Algo deu errado ao entrar. Tente de novo.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ref?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/");

  const { error, ref } = await searchParams;
  const errorMessage = error ? ERROR_LABEL[error] ?? ERROR_LABEL.falha : null;

  return (
    // .dark aqui: o login e sempre preto, mesmo com tema claro salvo.
    <div
      className="dark assinatura min-h-dvh flex flex-col px-6"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "calc(3.5rem + env(safe-area-inset-bottom))",
      }}
    >
      <Luz cheia />
      <div className="relative mx-auto mt-auto w-full max-w-sm">
        <p className="eyebrow text-text!">Escalas dos voluntários</p>
        <h1 className="mt-4 mb-10 text-[2.25rem]! min-[360px]:text-[2.625rem]! text-text">Bem-vindo(a)</h1>
        {errorMessage && (
          <p role="alert" className="text-sm text-danger mb-4">
            {errorMessage}
            {ref && <span className="text-text-muted"> · cód. {ref}</span>}
          </p>
        )}
        <LoginForm />
        <Marca alt="Getsêmani" className="mt-14 w-28" />
      </div>
    </div>
  );
}
