'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { addDays, format, isWeekend, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, ChevronLeft, ChevronRight, Info, Loader2, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { listarHorariosLivres } from '@/app/(public)/_actions/agendamento';
import { formatarValor } from '@/components/shared/agendamento-historico';
import { AvatarDoMedico, type MedicoAgendamento } from '@/components/shared/agendamento-medicos';
import { cn } from '@/lib/utils';

/**
 * Etapa 1 do agendamento — perfil do médico + horários da semana (layout "perfil e horários").
 *
 * Os horários vêm de `listarHorariosLivres`, a mesma action de antes: uma chamada por dia, e
 * a tela mostra cinco dias úteis de uma vez. Sábado e domingo continuam fora (como já estavam
 * no calendário), e qualquer data futura segue alcançável — pelas setas de semana ou pelo
 * calendário completo.
 *
 * Responsivo por container, não por viewport: o painel de horários divide a tela com o perfil
 * e com o menu lateral, então a largura da janela não diz quanto espaço ele tem. Estreito: abas
 * de dia e só os horários do dia ativo. Largo: cinco colunas, todos os horários visíveis.
 */

const DIAS_POR_SEMANA = 5;

type HorariosDoDia = string[] | 'erro';

function chaveDoDia(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

function proximoDiaUtil(d: Date): Date {
  let x = startOfDay(d);
  while (isWeekend(x)) x = addDays(x, 1);
  return x;
}

function diaUtilAnterior(d: Date): Date {
  let x = addDays(startOfDay(d), -1);
  while (isWeekend(x)) x = addDays(x, -1);
  return x;
}

/** `DIAS_POR_SEMANA` dias úteis seguidos a partir de `inicio`. */
function diasUteisDa(inicio: Date): Date[] {
  const dias: Date[] = [];
  let x = inicio;
  while (dias.length < DIAS_POR_SEMANA) {
    if (!isWeekend(x)) dias.push(x);
    x = addDays(x, 1);
  }
  return dias;
}

interface AgendamentoPerfilHorariosProps {
  medico: MedicoAgendamento;
  dataSelecionada: Date | undefined;
  horarioSelecionado: string | null;
  /** Omitidos juntos no agendamento público: lá as observações são pedidas depois do login. */
  observacoes?: string;
  onObservacoesChange?: (valor: string) => void;
  reservando: boolean;
  onSelecionarHorario: (data: Date, horario: string) => void;
  onReservar: () => void;
  onVoltar: () => void;
  /** Texto do botão principal. Padrão: "Continuar". */
  rotuloContinuar?: string;
}

export function AgendamentoPerfilHorarios({
  medico,
  dataSelecionada,
  horarioSelecionado,
  observacoes,
  onObservacoesChange,
  reservando,
  onSelecionarHorario,
  onReservar,
  onVoltar,
  rotuloContinuar = 'Continuar',
}: AgendamentoPerfilHorariosProps) {
  const [hoje] = useState(() => proximoDiaUtil(new Date()));

  const [inicio, setInicio] = useState<Date>(() =>
    dataSelecionada ? proximoDiaUtil(dataSelecionada) : hoje,
  );
  const [horarios, setHorarios] = useState<Record<string, HorariosDoDia>>({});
  const [diaAtivo, setDiaAtivo] = useState<string | null>(null);
  const [calendarioAberto, setCalendarioAberto] = useState(false);
  // Dias já pedidos nesta montagem — evita buscar de novo ao voltar de semana.
  const pedidos = useRef<Set<string>>(new Set());

  const dias = useMemo(() => diasUteisDa(inicio), [inicio]);

  const buscar = useCallback(
    (chave: string) => {
      pedidos.current.add(chave);
      listarHorariosLivres({ medicoId: medico.id, data: chave })
        .then((res) => {
          setHorarios((atual) => ({
            ...atual,
            [chave]: res.sucesso && res.dados ? res.dados : 'erro',
          }));
        })
        .catch(() => setHorarios((atual) => ({ ...atual, [chave]: 'erro' })));
    },
    [medico.id],
  );

  useEffect(() => {
    for (const d of dias) {
      const chave = chaveDoDia(d);
      if (!pedidos.current.has(chave)) buscar(chave);
    }
  }, [dias, buscar]);

  function tentarDeNovo(chave: string) {
    setHorarios((atual) => {
      const resto = { ...atual };
      delete resto[chave];
      return resto;
    });
    buscar(chave);
  }

  const chavesDaSemana = dias.map(chaveDoDia);
  const chaveSelecionada = dataSelecionada ? chaveDoDia(dataSelecionada) : null;
  const primeiraComHorario = chavesDaSemana.find((k) => {
    const h = horarios[k];
    return Array.isArray(h) && h.length > 0;
  });
  // Dia mostrado quando o painel está estreito: o que a pessoa tocou, senão o escolhido, senão o
  // primeiro com horário livre.
  const ativo =
    (diaAtivo && chavesDaSemana.includes(diaAtivo) ? diaAtivo : null) ??
    (chaveSelecionada && chavesDaSemana.includes(chaveSelecionada) ? chaveSelecionada : null) ??
    primeiraComHorario ??
    chavesDaSemana[0];

  const podeVoltarSemana = inicio > hoje;

  function irParaSemana(novoInicio: Date) {
    setInicio(novoInicio);
    setDiaAtivo(null);
  }

  function handleDataDoCalendario(data: Date | undefined) {
    if (!data) return;
    setInicio(proximoDiaUtil(data));
    setDiaAtivo(chaveDoDia(data));
    setCalendarioAberto(false);
  }

  const rotuloDoDia = dataSelecionada
    ? format(dataSelecionada, "EEEE, dd 'de' MMMM", { locale: ptBR })
    : null;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onVoltar}
        className="text-terracotta hover:text-primary dark:text-primary inline-flex items-center gap-1 text-sm font-semibold transition-colors"
      >
        <ChevronLeft size={16} />
        Voltar para a lista de médicos
      </button>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        {/* Perfil do médico */}
        <section
          aria-label="Perfil do médico"
          className="border-border/60 bg-card rounded-2xl border p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
            <AvatarDoMedico
              nome={medico.nome}
              avatarUrl={medico.avatarUrl}
              className="h-24 w-24 text-3xl sm:h-28 sm:w-28 sm:text-4xl"
            />
            <div className="min-w-0">
              <h2 className="font-heading text-2xl leading-tight font-bold tracking-tight text-balance">
                {medico.nome}
              </h2>
              {medico.crm && <p className="text-muted-foreground mt-1 text-sm">{medico.crm}</p>}
              <p className="text-terracotta dark:text-primary mt-1 text-base font-semibold">
                {medico.especialidade}
              </p>
            </div>
          </div>

          {medico.valorConsulta !== null && (
            <p className="border-border/60 mt-6 border-t pt-5 text-left! text-sm">
              <span className="text-primary text-2xl font-bold tabular-nums">
                R$ {formatarValor(medico.valorConsulta)}
              </span>{' '}
              <span className="text-muted-foreground">por consulta • ≈ 1 h • online</span>
            </p>
          )}

          {medico.bio && (
            <div className="mt-5">
              <h3 className="font-heading text-sm font-semibold">Sobre o médico</h3>
              <p className="text-muted-foreground mt-2 text-left! text-sm leading-relaxed whitespace-pre-line">
                {medico.bio}
              </p>
            </div>
          )}

          <div className="bg-primary-soft mt-6 flex items-start gap-2.5 rounded-xl p-3.5">
            <Video size={16} className="text-terracotta dark:text-primary mt-0.5 shrink-0" />
            <p className="text-muted-foreground text-left! text-xs leading-relaxed">
              Consulta por videochamada, com duração aproximada de 1 hora. Você pode trocar de
              médico ou data a qualquer momento antes de reservar o horário.
            </p>
          </div>
        </section>

        {/* Horários */}
        <section
          aria-label="Horários disponíveis"
          className="border-border/60 bg-card @container rounded-2xl border p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
            <h2 className="font-heading text-lg font-bold tracking-tight">Horários disponíveis</h2>
            <div className="flex items-center gap-1">
              <Popover open={calendarioAberto} onOpenChange={setCalendarioAberto}>
                <PopoverTrigger
                  aria-label="Escolher outra data no calendário"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3"
                >
                  <CalendarDays size={14} />
                  Calendário
                </PopoverTrigger>
                <PopoverContent align="end" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dataSelecionada}
                    onSelect={handleDataDoCalendario}
                    locale={ptBR}
                    disabled={(date) => date < hoje || isWeekend(date)}
                  />
                </PopoverContent>
              </Popover>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                aria-label="Semana anterior"
                disabled={!podeVoltarSemana}
                onClick={() => {
                  // Volta `DIAS_POR_SEMANA` dias úteis, sem passar de hoje.
                  let novo = inicio;
                  for (let i = 0; i < DIAS_POR_SEMANA; i++) novo = diaUtilAnterior(novo);
                  irParaSemana(novo < hoje ? hoje : novo);
                }}
              >
                <ChevronLeft size={16} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                aria-label="Próxima semana"
                onClick={() => irParaSemana(proximoDiaUtil(addDays(dias[dias.length - 1], 1)))}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>

          {/* Cabeçalho dos dias — abas quando estreito, títulos de coluna quando largo */}
          <div role="tablist" aria-label="Dias da semana" className="mt-3 grid grid-cols-5 gap-1">
            {dias.map((d) => {
              const chave = chaveDoDia(d);
              const lista = horarios[chave];
              const semHorarios = Array.isArray(lista) && lista.length === 0;
              const ehAtivo = chave === ativo;
              return (
                <button
                  key={chave}
                  type="button"
                  role="tab"
                  aria-selected={ehAtivo}
                  onClick={() => setDiaAtivo(chave)}
                  className={cn(
                    'focus-visible:ring-ring/50 flex flex-col items-center rounded-xl px-1 py-2 text-center transition-colors outline-none focus-visible:ring-3',
                    ehAtivo ? 'bg-primary-soft @md:bg-transparent' : 'hover:bg-muted/60',
                    semHorarios && 'opacity-55',
                  )}
                >
                  <span className="text-muted-foreground text-[11px] font-bold tracking-wide uppercase">
                    {format(d, 'EEEE', { locale: ptBR }).slice(0, 3)}
                  </span>
                  <span className="font-heading text-xl leading-tight font-bold tabular-nums">
                    {format(d, 'dd')}
                  </span>
                  <span className="text-muted-foreground text-[11px] font-semibold">
                    {format(d, 'MMM', { locale: ptBR }).replace('.', '')}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Horários — dia ativo (estreito) ou os cinco dias lado a lado (largo) */}
          <div className="mt-3 @md:grid @md:grid-cols-5 @md:gap-1" role="tabpanel">
            {dias.map((d) => {
              const chave = chaveDoDia(d);
              const lista = horarios[chave];
              return (
                <div
                  key={chave}
                  className={cn('min-w-0', chave === ativo ? 'block' : 'hidden @md:block')}
                >
                  {lista === undefined ? (
                    <div className="flex justify-center py-6">
                      <Loader2
                        size={18}
                        className="text-primary animate-spin"
                        aria-label="Carregando horários"
                      />
                    </div>
                  ) : lista === 'erro' ? (
                    <div className="py-4 text-center">
                      <p className="text-muted-foreground text-center! text-xs">
                        Não foi possível carregar.
                      </p>
                      <button
                        type="button"
                        onClick={() => tentarDeNovo(chave)}
                        className="text-terracotta dark:text-primary mt-1 text-xs font-semibold underline underline-offset-2"
                      >
                        Tentar de novo
                      </button>
                    </div>
                  ) : lista.length === 0 ? (
                    <p className="text-muted-foreground py-4 text-center text-center! text-xs">
                      Sem horários neste dia
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 @md:grid-cols-1 @md:gap-1.5">
                      {lista.map((h) => {
                        const escolhido = chave === chaveSelecionada && h === horarioSelecionado;
                        return (
                          <button
                            key={h}
                            type="button"
                            aria-pressed={escolhido}
                            aria-label={`${format(d, "dd 'de' MMMM", { locale: ptBR })}, ${h}`}
                            onClick={() => onSelecionarHorario(d, h)}
                            className={cn(
                              'focus-visible:ring-ring/50 h-10 rounded-lg px-2 text-sm font-semibold tabular-nums transition-colors outline-none focus-visible:ring-3 @md:h-8',
                              escolhido
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'bg-primary-soft text-terracotta hover:bg-primary/20 dark:text-primary',
                            )}
                          >
                            {h}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {horarioSelecionado && rotuloDoDia && (
            <div className="border-border/60 mt-5 space-y-3 border-t pt-5">
              <p className="text-left! text-sm">
                <span className="text-muted-foreground">Horário escolhido: </span>
                <span className="font-semibold first-letter:uppercase">{rotuloDoDia}</span>
                <span className="font-semibold"> às {horarioSelecionado}</span>
              </p>
              {onObservacoesChange && (
                <Textarea
                  value={observacoes ?? ''}
                  onChange={(e) => onObservacoesChange(e.target.value)}
                  placeholder="Observações para o médico (opcional)"
                  className="min-h-[72px]"
                />
              )}
            </div>
          )}

          <Button
            type="button"
            onClick={onReservar}
            disabled={!horarioSelecionado || reservando}
            className="btn-pill mt-4 h-10 w-full gap-2 text-sm font-semibold"
          >
            {reservando ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ChevronRight size={16} />
            )}
            {reservando ? 'Aguarde…' : rotuloContinuar}
          </Button>
          <p className="text-muted-foreground mt-2 flex items-center justify-center gap-1.5 text-center text-center! text-xs">
            <Info size={12} className="shrink-0" />
            Horários de Brasília. Selecione um horário para continuar.
          </p>
        </section>
      </div>
    </div>
  );
}
