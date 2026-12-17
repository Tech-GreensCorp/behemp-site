'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { FormularioDeEntrada } from '@/components/auth/formulario-de-entrada';
import {
  linkDeRetomada,
  linkParaEntrar,
  type IntencaoDeAgendamento,
} from '@/lib/agendamento/intencao';

/**
 * Login DENTRO da etapa de identificação do agendamento público — sem mandar a pessoa para
 * `/entrar`.
 *
 * Reaproveita o `FormularioDeEntrada` da tela oficial de login (e-mail + senha, com o código por
 * e-mail quando o Clerk pedir verificação de dispositivo, e a regra do paciente liberado pela
 * equipe). Não há segunda implementação de login. Entrou, vai para a REVISÃO (o link de retomada,
 * que carrega só médico e horário) — a reserva continua exigindo o clique de lá.
 *
 * "Outras formas de entrar" (Google, código sem senha, esqueci a senha) vivem no widget do
 * Clerk, que só existe em `/entrar`: esse botão é a ÚNICA saída do fluxo, e é opcional.
 */
export function AgendamentoEntrada({
  intencao,
  onCriarConta,
  onVoltar,
}: {
  intencao: IntencaoDeAgendamento;
  onCriarConta: () => void;
  onVoltar: () => void;
}) {
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-left! text-base font-semibold">Entre na sua conta</h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onVoltar}>
            Voltar
          </Button>
          <Button variant="outline" size="sm" onClick={onCriarConta} className="rounded-full">
            Criar minha conta
          </Button>
        </div>
      </div>

      <FormularioDeEntrada
        destino={linkDeRetomada(intencao)}
        onOutrasFormas={() => router.push(linkParaEntrar(intencao))}
        rodape={
          <p className="mt-5 border-t border-gray-100 pt-4 text-center text-sm text-gray-500">
            Ainda não tem conta?{' '}
            <button
              type="button"
              onClick={onCriarConta}
              className="font-semibold text-[#EA5429] hover:text-[#D64319]"
            >
              Criar minha conta
            </button>
          </p>
        }
      />
    </div>
  );
}
