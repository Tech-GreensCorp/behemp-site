import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EtapaDoAgendamento {
  label: string;
}

/** Fluxo logado: o paciente já tem conta, então não há etapa de identificação. */
export const ETAPAS_LOGADO: readonly EtapaDoAgendamento[] = [
  { label: 'Médico' },
  { label: 'Data/Hora' },
  { label: 'Confirmação' },
  { label: 'Pagamento' },
];

/**
 * Fluxo que começa no agendamento público (`/agendamento`): a conta é criada no meio do
 * caminho, e as etapas seguintes acontecem em `/paciente/agendamento`. A lista é a MESMA nas
 * duas páginas, para o indicador não "perder" uma etapa na troca de tela.
 */
export const ETAPAS_PUBLICO: readonly EtapaDoAgendamento[] = [
  { label: 'Médico' },
  { label: 'Data/Hora' },
  { label: 'Identificação' },
  { label: 'Revisão' },
  { label: 'Pagamento' },
];

/**
 * Indicador de etapas do agendamento — um só visual para o fluxo inteiro (antes morava
 * dentro do wizard). `atual` é o índice da etapa em andamento, a partir de 0.
 */
export function AgendamentoEtapas({
  etapas,
  atual,
  className,
}: {
  etapas: readonly EtapaDoAgendamento[];
  atual: number;
  className?: string;
}) {
  return (
    <ol
      aria-label="Etapas do agendamento"
      className={cn('flex items-center justify-center gap-1 sm:gap-2', className)}
    >
      {etapas.map((etapa, i) => (
        <li
          key={etapa.label}
          aria-current={i === atual ? 'step' : undefined}
          className="flex items-center gap-1 sm:gap-2"
        >
          <div
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all sm:h-8 sm:w-8',
              i < atual
                ? 'bg-primary text-primary-foreground'
                : i === atual
                  ? 'bg-primary text-primary-foreground ring-primary/20 ring-4'
                  : 'bg-muted text-muted-foreground',
            )}
          >
            {i < atual ? <CheckCircle2 size={16} /> : i + 1}
          </div>
          {/* No celular só a etapa atual mostra o nome; as outras viram só o círculo. */}
          <span
            className={cn(
              'text-xs font-medium sm:text-sm',
              i === atual ? 'text-foreground' : 'text-muted-foreground hidden sm:block',
            )}
          >
            {etapa.label}
          </span>
          {i < etapas.length - 1 && (
            <div
              className={cn(
                'h-1 w-3 rounded-full transition-colors sm:mx-2 sm:w-8',
                i < atual ? 'bg-primary' : 'bg-border',
              )}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
