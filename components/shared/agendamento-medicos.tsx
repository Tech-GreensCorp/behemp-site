'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatarValor, iniciaisDoNome } from '@/components/shared/agendamento-historico';
import { cn } from '@/lib/utils';

/**
 * Etapa 0 do agendamento — lista de médicos em cartões (layout "Encontre seu médico").
 * Puramente visual: a escolha sobe por `onSelecionar` e quem decide o que fazer com ela
 * (e a regra `agendavel`) continua sendo o wizard.
 */

export interface MedicoAgendamento {
  id: string;
  nome: string;
  especialidade: string;
  bio: string | null;
  crm: string | null;
  avatarUrl: string | null;
  valorConsulta: number | null;
  googleConectado: boolean;
  /** `podeAgendarCom` — `false` só com o bloqueio do Mercado Pago ligado e o médico sem conta. */
  agendavel: boolean;
}

/** Só tokens laranja que já existem no tema (primary, terracotta, primary-soft) — nenhuma cor nova. */
const TONS_DO_AVATAR = [
  'bg-primary text-primary-foreground',
  'bg-terracotta text-white',
  'bg-primary-soft text-terracotta ring-1 ring-primary/30 dark:text-primary',
];

function tomDoAvatar(nome: string): string {
  let hash = 0;
  for (const c of nome) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return TONS_DO_AVATAR[hash % TONS_DO_AVATAR.length];
}

interface AvatarDoMedicoProps {
  nome: string;
  avatarUrl: string | null;
  /** Tamanho e tipografia — ex.: `h-20 w-20 text-2xl`. */
  className?: string;
}

/** Foto do médico, ou as iniciais num círculo colorido quando não há foto. */
export function AvatarDoMedico({ nome, avatarUrl, className }: AvatarDoMedicoProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={nome}
        className={cn('shrink-0 rounded-full object-cover', className)}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={cn(
        'font-heading flex shrink-0 items-center justify-center rounded-full font-bold',
        tomDoAvatar(nome),
        className,
      )}
    >
      {iniciaisDoNome(nome)}
    </div>
  );
}

interface AgendamentoListaMedicosProps {
  medicos: MedicoAgendamento[];
  carregando: boolean;
  onSelecionar: (medico: MedicoAgendamento) => void;
}

export function AgendamentoListaMedicos({
  medicos,
  carregando,
  onSelecionar,
}: AgendamentoListaMedicosProps) {
  return (
    <section aria-labelledby="titulo-lista-medicos" className="space-y-6">
      <div>
        <h2
          id="titulo-lista-medicos"
          className="font-heading text-xl font-bold tracking-tight sm:text-2xl"
        >
          Encontre seu médico
        </h2>
        <p className="text-muted-foreground mt-1 text-left! text-sm">
          Escolha o especialista, veja o perfil e agende sua consulta online. Todos os profissionais
          são especializados em medicina endocanabinóide.
        </p>
      </div>

      {carregando ? (
        <div className="flex justify-center py-16">
          <Loader2
            size={28}
            className="text-primary animate-spin"
            aria-label="Carregando médicos"
          />
        </div>
      ) : medicos.length === 0 ? (
        <div className="border-border/60 bg-card flex flex-col items-center justify-center rounded-2xl border px-6 py-14 text-center">
          <p className="text-sm font-medium">Nenhum médico disponível no momento</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Entre em contato conosco para mais informações
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-5">
          {medicos.map((m) => (
            <li key={m.id} className="flex min-w-0">
              <article
                className={cn(
                  'border-border/60 bg-card flex w-full min-w-0 flex-col items-center rounded-2xl border p-6 text-center shadow-sm transition-all',
                  m.agendavel ? 'hover:border-primary/40 hover:shadow-md' : 'opacity-70',
                )}
              >
                <AvatarDoMedico
                  nome={m.nome}
                  avatarUrl={m.avatarUrl}
                  className="h-20 w-20 text-2xl"
                />

                <h3 className="font-heading mt-4 text-base leading-snug font-semibold text-balance">
                  {m.nome}
                </h3>
                <p className="text-terracotta dark:text-primary mt-1 text-sm font-semibold">
                  {m.especialidade}
                </p>
                {m.crm && <p className="text-muted-foreground mt-1 text-xs">{m.crm}</p>}

                {m.bio && (
                  <p className="text-muted-foreground mt-3 line-clamp-2 text-center! text-xs leading-relaxed">
                    {m.bio}
                  </p>
                )}

                {m.valorConsulta !== null && (
                  <p className="mt-4 text-xl font-bold tabular-nums">
                    R$ {formatarValor(m.valorConsulta)}{' '}
                    <span className="text-muted-foreground text-xs font-normal">/ consulta</span>
                  </p>
                )}

                <div className="mt-auto w-full pt-5">
                  <Button
                    type="button"
                    onClick={() => onSelecionar(m)}
                    disabled={!m.agendavel}
                    aria-disabled={!m.agendavel}
                    className="btn-pill h-10 w-full font-semibold"
                  >
                    Ver perfil e horários
                  </Button>
                  {!m.agendavel && (
                    <p className="text-muted-foreground mt-2 text-center! text-xs leading-snug">
                      Agendamento pelo site ainda indisponível para este médico. Escolha outro
                      profissional ou fale com a clínica.
                    </p>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <p className="text-muted-foreground text-left! text-xs">
        Escolha um médico para ver o perfil completo e os horários disponíveis.
      </p>
    </section>
  );
}
