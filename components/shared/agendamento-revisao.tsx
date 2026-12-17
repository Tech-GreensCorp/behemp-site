'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { AvatarDoMedico, type MedicoAgendamento } from '@/components/shared/agendamento-medicos';
import { formatarValor } from '@/components/shared/agendamento-historico';

/** Dados do próprio paciente, só para ele conferir antes de reservar. */
export interface PacienteDaRevisao {
  nome: string;
  email: string;
  telefone: string | null;
}

interface AgendamentoRevisaoProps {
  medico: MedicoAgendamento;
  dataHora: Date;
  paciente: PacienteDaRevisao | null;
  observacoes: string;
  confirmando: boolean;
  onObservacoesChange: (valor: string) => void;
  onVoltar: () => void;
  onConfirmar: () => void;
}

/**
 * Revisão ANTES de reservar — o passo que o agendamento público acrescenta.
 *
 * 🔴 Aqui ainda NÃO existe consulta. O horário só é travado quando o paciente clica em
 * "Reservar e ir para o pagamento", e é um clique só (`confirmando` desabilita o botão): é o
 * que impede reserva duplicada por quem volta ao link de retomada, recarrega a página ou clica
 * duas vezes. Quem abandona a revisão não deixa nada no banco.
 */
export function AgendamentoRevisao({
  medico,
  dataHora,
  paciente,
  observacoes,
  confirmando,
  onObservacoesChange,
  onVoltar,
  onConfirmar,
}: AgendamentoRevisaoProps) {
  return (
    <Card className="mx-auto w-full max-w-2xl rounded-2xl border-0 shadow-sm">
      <CardHeader>
        <CardTitle>Revise seu agendamento</CardTitle>
        <p className="text-muted-foreground text-left! text-sm">
          Confira os dados abaixo. O horário só é reservado quando você continuar para o pagamento.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="border-border/60 space-y-3 rounded-xl border p-5">
          <div className="border-border/60 flex items-center gap-3 border-b pb-3">
            <AvatarDoMedico
              nome={medico.nome}
              avatarUrl={medico.avatarUrl}
              className="h-11 w-11 text-sm"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{medico.nome}</p>
              <p className="text-muted-foreground truncate text-left! text-xs">
                {medico.especialidade}
              </p>
            </div>
          </div>
          <Linha rotulo="Data">
            {format(dataHora, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </Linha>
          <Linha rotulo="Horário">{format(dataHora, 'HH:mm')}</Linha>
          {medico.valorConsulta !== null && (
            <Linha rotulo="Valor">R$ {formatarValor(medico.valorConsulta)}</Linha>
          )}
        </div>

        {paciente && (
          <div className="border-border/60 space-y-3 rounded-xl border p-5">
            <p className="text-sm font-semibold">Seus dados</p>
            <Linha rotulo="Nome">{paciente.nome}</Linha>
            <Linha rotulo="E-mail">{paciente.email}</Linha>
            {paciente.telefone && <Linha rotulo="Telefone">{paciente.telefone}</Linha>}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="observacoes-revisao" className="text-sm font-medium">
            Observações para o médico <span className="text-muted-foreground">(opcional)</span>
          </label>
          <Textarea
            id="observacoes-revisao"
            value={observacoes}
            onChange={(e) => onObservacoesChange(e.target.value)}
            disabled={confirmando}
            className="min-h-[72px]"
          />
        </div>

        <div className="border-primary/20 bg-primary-soft rounded-xl border p-4">
          <p className="text-terracotta dark:text-primary flex items-center gap-1.5 text-left! text-sm font-medium">
            <Clock size={14} />
            Você terá um prazo para pagar
          </p>
          <p className="text-muted-foreground mt-1 text-left! text-xs">
            Ao continuar, ninguém mais pode reservar este horário até o fim do prazo. Se o pagamento
            não for feito, o horário é liberado automaticamente.
          </p>
        </div>

        <div className="text-muted-foreground flex items-start gap-2 text-xs">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" />
          <p className="text-left!">
            O pagamento só é confirmado depois da etapa seguinte. Você pode cancelar a reserva antes
            da consulta pela área de agendamento.
          </p>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onVoltar} disabled={confirmando} className="gap-1">
            <ChevronLeft size={14} />
            Voltar
          </Button>
          <Button onClick={onConfirmar} disabled={confirmando} className="flex-1 gap-2">
            {confirmando && <Loader2 size={16} className="animate-spin" />}
            {confirmando ? 'Reservando…' : 'Reservar e ir para o pagamento'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="text-right font-medium break-words">{children}</span>
    </div>
  );
}
