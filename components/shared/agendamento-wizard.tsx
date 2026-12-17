'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  listarHorariosLivres,
  listarMedicosDisponiveis,
  reservarConsulta,
  iniciarAguardoPagamento,
  type ReservaAtivaAgendamento,
  type HistoricoAgendamentoItem,
} from '@/app/(public)/_actions/agendamento';
import { AgendamentoPagamentoStep } from '@/components/shared/agendamento-pagamento-step';
import {
  AgendamentoHistorico,
  formatarValor,
} from '@/components/shared/agendamento-historico';
import {
  AgendamentoListaMedicos,
  AvatarDoMedico,
  type MedicoAgendamento,
} from '@/components/shared/agendamento-medicos';
import { AgendamentoPerfilHorarios } from '@/components/shared/agendamento-horarios';
import {
  AgendamentoEtapas,
  ETAPAS_LOGADO,
  ETAPAS_PUBLICO,
} from '@/components/shared/agendamento-etapas';
import {
  AgendamentoRevisao,
  type PacienteDaRevisao,
} from '@/components/shared/agendamento-revisao';
import type { IntencaoDeAgendamento } from '@/lib/agendamento/intencao';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, Clock, Loader2, ShieldCheck } from 'lucide-react';

/**
 * Wizard multi-step para agendamento de consultas — vive dentro da área logada
 * (`/paciente/agendamento`), já protegida pelo layout de `(paciente)`.
 *
 * Steps:
 * 0. Seleção de médico (cartões — `AgendamentoListaMedicos`)
 * 1. Perfil do médico e horários da semana (`AgendamentoPerfilHorarios`) — ao continuar, reserva o horário por um prazo curto
 *    (`reservarConsulta`); ninguém mais consegue reservar o mesmo horário enquanto
 *    a reserva estiver ativa
 * 2. Confirmação da reserva — dentro do prazo, avança para pagamento (`iniciarAguardoPagamento`).
 *    A consulta continua 'reservada' (aguardando pagamento) até uma confirmação real existir.
 * 3. Pagamento — Payment Brick do Mercado Pago (cartão de crédito e PIX), confirmado pelo webhook.
 *
 * A etapa inicial NÃO nasce sempre em 0: `reservaAtivaInicial` vem do servidor
 * (`obterEstadoAgendamentoPaciente`, chamada pela Server Component da página) e reflete a
 * reserva real no banco — reload ou saída da tela não faz o paciente perder o lugar.
 */

interface AgendamentoWizardProps {
  reservaAtivaInicial: ReservaAtivaAgendamento | null;
  /** Public key do Payment Brick, lida no servidor pela página. `null` = pagamento indisponível. */
  publicKeyMercadoPago: string | null;
  historicoInicial: HistoricoAgendamentoItem[];
  /**
   * Médico + horário escolhidos no agendamento público (`/agendamento`) ANTES de haver conta. Vem
   * da URL, já validada por `lerIntencao`. Uma reserva ativa SEMPRE vence a intenção: quem
   * volta ao link depois de reservar retoma a reserva, não cria outra.
   */
  intencaoInicial?: IntencaoDeAgendamento | null;
  /** Dados do próprio paciente, para a tela de revisão. */
  pacienteDaRevisao?: PacienteDaRevisao | null;
}

export function AgendamentoWizard({
  reservaAtivaInicial,
  historicoInicial,
  publicKeyMercadoPago,
  intencaoInicial = null,
  pacienteDaRevisao = null,
}: AgendamentoWizardProps) {
  const router = useRouter();

  const [step, setStep] = useState(() => {
    if (!reservaAtivaInicial) return 0;
    return reservaAtivaInicial.aguardandoPagamento ? 3 : 2;
  });
  const [medicos, setMedicos] = useState<MedicoAgendamento[]>([]);
  const [medicoSelecionado, setMedicoSelecionado] = useState<MedicoAgendamento | null>(() =>
    reservaAtivaInicial
      ? {
          id: reservaAtivaInicial.medicoId,
          nome: reservaAtivaInicial.medicoNome,
          especialidade: reservaAtivaInicial.medicoEspecialidade,
          bio: null,
          crm: null,
          avatarUrl: reservaAtivaInicial.medicoAvatarUrl,
          valorConsulta: reservaAtivaInicial.valor,
          googleConectado: false,
          // Retomando uma reserva: ela já passou pela checagem de `reservarConsulta`.
          agendavel: true,
        }
      : null,
  );
  const [dataSelecionada, setDataSelecionada] = useState<Date | undefined>(() =>
    reservaAtivaInicial ? new Date(reservaAtivaInicial.dataHora) : undefined,
  );
  // Muda quando uma reserva falha, para a tela de horários remontar e buscar de novo.
  const [versaoDosHorarios, setVersaoDosHorarios] = useState(0);
  const [horarioSelecionado, setHorarioSelecionado] = useState<string | null>(() =>
    reservaAtivaInicial ? format(new Date(reservaAtivaInicial.dataHora), 'HH:mm') : null,
  );
  const [observacoes, setObservacoes] = useState(() => reservaAtivaInicial?.observacoes ?? '');
  const [carregando, setCarregando] = useState(() => !reservaAtivaInicial);
  // Verdadeiro enquanto a intenção vinda do agendamento público é conferida (médico ainda
  // disponível? horário ainda livre?) — evita piscar a lista de médicos antes da revisão.
  const [retomando, setRetomando] = useState(() => !!intencaoInicial && !reservaAtivaInicial);
  const [reservando, setReservando] = useState(false);
  const [avancandoPagamento, setAvancandoPagamento] = useState(false);
  const [historico, setHistorico] = useState<HistoricoAgendamentoItem[]>(historicoInicial);
  const [reserva, setReserva] = useState<{
    consultaId: string;
    expiraEm: string;
    valor: number | null;
    moeda: string;
  } | null>(() =>
    reservaAtivaInicial
      ? {
          consultaId: reservaAtivaInicial.consultaId,
          expiraEm: reservaAtivaInicial.expiraEm,
          valor: reservaAtivaInicial.valor,
          moeda: reservaAtivaInicial.moeda,
        }
      : null,
  );

  useEffect(() => {
    // Retomando direto na confirmação/pagamento: `carregando` já nasceu `false` (ver
    // inicializador acima) — não precisa da lista de médicos nem de um fetch aqui.
    if (reservaAtivaInicial) return;

    async function retomarIntencao(lista: MedicoAgendamento[], intencao: IntencaoDeAgendamento) {
      const medico = lista.find((m) => m.id === intencao.medicoId);
      if (!medico || !medico.agendavel) {
        toast.error('O médico escolhido não está disponível para agendamento. Escolha outro.');
        setRetomando(false);
        return;
      }

      const quando = new Date(intencao.dataHora);
      const hora = format(quando, 'HH:mm');
      const livres = await listarHorariosLivres({
        medicoId: medico.id,
        data: format(quando, 'yyyy-MM-dd'),
      });

      setMedicoSelecionado(medico);
      if (livres.sucesso && livres.dados?.includes(hora)) {
        setDataSelecionada(quando);
        setHorarioSelecionado(hora);
        setStep(2); // Revisão — ainda sem reserva
      } else {
        toast.error('Esse horário acabou de ser ocupado. Escolha outro horário.');
        setStep(1);
      }
      setRetomando(false);
    }

    async function carregarMedicos() {
      setCarregando(true);
      const res = await listarMedicosDisponiveis();
      const lista = res.sucesso && res.dados ? res.dados : [];
      setMedicos(lista);
      if (intencaoInicial) await retomarIntencao(lista, intencaoInicial);
      setCarregando(false);
    }
    carregarMedicos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelecionarHorario(data: Date, horario: string) {
    setDataSelecionada(data);
    setHorarioSelecionado(horario);
  }

  function handleSelecionarMedico(medico: MedicoAgendamento) {
    if (!medico.agendavel) return;
    setMedicoSelecionado(medico);
    setStep(1);
    setDataSelecionada(undefined);
    setHorarioSelecionado(null);
  }

  function horarioSelecionadoParaData(): Date | null {
    if (!dataSelecionada || !horarioSelecionado) return null;
    const [hora, minuto] = horarioSelecionado.split(':');
    const dataHora = new Date(dataSelecionada);
    dataHora.setHours(parseInt(hora), parseInt(minuto), 0, 0);
    return dataHora;
  }

  // Data/Hora → Confirmação: reserva o horário (trava com prazo). Se falhar, não
  // avança — outra pessoa pode ter acabado de reservar o mesmo horário, ou algo
  // real está quebrado (auth, banco).
  async function reservarHorario() {
    if (!medicoSelecionado) return null;
    const dataHora = horarioSelecionadoParaData();
    if (!dataHora) return null;

    const res = await reservarConsulta({
      medicoId: medicoSelecionado.id,
      dataHora: dataHora.toISOString(),
      observacoes: observacoes || undefined,
    });

    if (res.sucesso && res.dados) {
      setReserva(res.dados);

      // Atualização otimista do histórico — evita esperar um reload para o paciente ver
      // a reserva que acabou de criar na lista abaixo do wizard.
      setHistorico((atual) => [
        {
          id: res.dados!.consultaId,
          medicoId: medicoSelecionado.id,
          medicoNome: medicoSelecionado.nome,
          medicoEspecialidade: medicoSelecionado.especialidade,
          medicoAvatarUrl: medicoSelecionado.avatarUrl,
          dataHora: dataHora.toISOString(),
          status: 'reservada',
          valor: res.dados!.valor,
          moeda: res.dados!.moeda,
          expiraEm: res.dados!.expiraEm,
          observacoes: observacoes || null,
          remarcadaPeloPacienteEm: null,
        },
        ...atual,
      ]);
      return res.dados;
    }

    toast.error(res.erro ?? 'Não foi possível reservar este horário. Tente novamente.');
    // O horário pode ter sido tomado por outra pessoa: limpa a escolha e atualiza a grade.
    setHorarioSelecionado(null);
    setVersaoDosHorarios((v) => v + 1);
    return null;
  }

  async function handleReservar() {
    setReservando(true);
    const dados = await reservarHorario();
    setReservando(false);
    if (dados) setStep(2); // Confirmação
  }

  // Revisão (vinda do agendamento público) → Pagamento, num clique só: reserva e já abre o
  // pagamento. `reservando` fica ligado nas duas chamadas — é o que impede um segundo clique
  // de criar outra reserva. Se a reserva sai e o avanço falha, a tela de confirmação da
  // reserva (step 2 com `reserva`) assume, com o botão "Continuar para pagamento".
  async function handleConfirmarRevisao() {
    setReservando(true);
    const dados = await reservarHorario();
    if (!dados) {
      setReservando(false);
      setStep(1);
      return;
    }
    const ir = await iniciarAguardoPagamento({ consultaId: dados.consultaId });
    setReservando(false);
    if (ir.sucesso) {
      toast.success('Horário reservado! Finalize o pagamento para confirmar sua consulta.');
      setStep(3); // Pagamento
    } else {
      toast.error(ir.erro ?? 'Erro ao avançar para o pagamento');
    }
  }

  // Confirmação da reserva → Pagamento. NÃO confirma o agendamento de verdade (isso só
  // acontece quando existir pagamento real) — só avisa o paciente e avança a tela.
  async function handleContinuarParaPagamento() {
    if (!reserva) return;

    setAvancandoPagamento(true);
    const res = await iniciarAguardoPagamento({ consultaId: reserva.consultaId });
    setAvancandoPagamento(false);

    if (res.sucesso) {
      toast.success('Horário reservado! Finalize o pagamento para confirmar sua consulta.');
      setStep(3); // Pagamento
    } else {
      toast.error(res.erro ?? 'Erro ao avançar para o pagamento');
    }
  }

  // Prazo da reserva expirou enquanto o paciente estava na tela de pagamento — o backend
  // já vai liberar o horário (cron ou próxima leitura de `obterEstadoAgendamentoPaciente`);
  // aqui só refletimos isso na tela na hora, sem esperar reload.
  function handleReservaExpirada() {
    if (!reserva) return;
    toast.error('O prazo para pagamento acabou. Escolha um novo horário.');
    setHistorico((atual) =>
      atual.map((item) =>
        item.id === reserva.consultaId ? { ...item, status: 'cancelada' as const } : item,
      ),
    );
    setStep(0);
    setMedicoSelecionado(null);
    setDataSelecionada(undefined);
    setHorarioSelecionado(null);
    setObservacoes('');
    setReserva(null);
    router.refresh();
  }

  /** O webhook confirmou: o histórico passa a mostrar a consulta agendada. */
  function handlePagamentoConfirmado() {
    if (!reserva) return;
    toast.success('Pagamento confirmado — sua consulta está agendada.');
    setHistorico((atual) =>
      atual.map((item) =>
        item.id === reserva.consultaId ? { ...item, status: 'agendada' as const } : item,
      ),
    );
    router.refresh();
  }

  const dataHoraReserva = horarioSelecionadoParaData();

  // Quem veio do agendamento público já passou pela "Identificação": o indicador mostra as 5
  // etapas, e Confirmação/Pagamento passam a ser a 4ª e a 5ª. Quem agenda logado vê as 4 de sempre.
  const veioDoPublico = !!intencaoInicial;
  const etapas = veioDoPublico ? ETAPAS_PUBLICO : ETAPAS_LOGADO;
  const etapaVisual = veioDoPublico && step >= 2 ? step + 1 : step;

  return (
    <div className="space-y-8">

      {/* Indicador de etapas — o mesmo componente da vitrine pública */}
      <AgendamentoEtapas etapas={etapas} atual={etapaVisual} />

      {/* Conferindo a escolha vinda do agendamento público */}
      {retomando && (
        <Card className="mx-auto w-full max-w-2xl rounded-2xl border-0 shadow-sm">
          <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-12 text-sm">
            <Loader2 size={16} className="animate-spin" />
            Preparando seu agendamento…
          </CardContent>
        </Card>
      )}

      {/* Step 0 — Seleção de médico */}
      {step === 0 && !retomando && (
        <AgendamentoListaMedicos
          medicos={medicos}
          carregando={carregando}
          onSelecionar={handleSelecionarMedico}
        />
      )}

      {/* Step 1 — Perfil do médico e horários */}
      {step === 1 && medicoSelecionado && (
        <AgendamentoPerfilHorarios
          key={`${medicoSelecionado.id}-${versaoDosHorarios}`}
          medico={medicoSelecionado}
          dataSelecionada={dataSelecionada}
          horarioSelecionado={horarioSelecionado}
          observacoes={observacoes}
          reservando={reservando}
          onSelecionarHorario={handleSelecionarHorario}
          onObservacoesChange={setObservacoes}
          onReservar={handleReservar}
          onVoltar={() => setStep(0)}
        />
      )}

      {/* Step 2 (revisão) — veio do agendamento público: AINDA NÃO existe reserva */}
      {step === 2 && medicoSelecionado && dataHoraReserva && !reserva && (
        <AgendamentoRevisao
          medico={medicoSelecionado}
          dataHora={dataHoraReserva}
          paciente={pacienteDaRevisao}
          observacoes={observacoes}
          confirmando={reservando}
          onObservacoesChange={setObservacoes}
          onVoltar={() => setStep(1)}
          onConfirmar={handleConfirmarRevisao}
        />
      )}

      {/* Step 2 — Confirmação da reserva (dentro do prazo) */}
      {step === 2 && medicoSelecionado && dataSelecionada && horarioSelecionado && reserva && (
        <Card className="mx-auto w-full max-w-2xl rounded-2xl border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Confirme sua reserva</CardTitle>
            <p className="text-sm text-muted-foreground">
              Revise os dados abaixo antes de continuar para o pagamento.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-xl border border-border/60 p-5 space-y-3">
              <div className="flex items-center gap-3 border-b border-border/60 pb-3">
                <AvatarDoMedico
                  nome={medicoSelecionado.nome}
                  avatarUrl={medicoSelecionado.avatarUrl}
                  className="h-11 w-11 text-sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{medicoSelecionado.nome}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {medicoSelecionado.especialidade}
                  </p>
                </div>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Data</span>
                <span className="font-medium">
                  {format(dataSelecionada, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Horário</span>
                <span className="font-medium">{horarioSelecionado}</span>
              </div>
              {reserva.valor !== null && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Valor</span>
                  <span className="font-medium">
                    {reserva.moeda} {formatarValor(reserva.valor)}
                  </span>
                </div>
              )}
              {observacoes && (
                <div className="border-t border-border/60 pt-2.5">
                  <span className="text-sm text-muted-foreground">Observações</span>
                  <p className="mt-1 text-sm">{observacoes}</p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-primary/20 bg-primary-soft p-4">
              <p className="text-terracotta dark:text-primary flex items-center gap-1.5 text-sm font-medium">
                <Clock size={14} />
                Horário reservado até{' '}
                {new Date(reserva.expiraEm).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Ninguém mais pode reservar este horário enquanto o prazo não expira. Se o prazo
                passar sem pagamento, o horário é liberado automaticamente.
              </p>
            </div>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={14} className="mt-0.5 shrink-0" />
              <p>
                Cancelamentos podem ser feitos a qualquer momento antes da consulta pela área de
                agendamento. O pagamento só é confirmado após a conclusão da etapa seguinte.
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="gap-1">
                <ChevronLeft size={14} />
                Voltar
              </Button>
              <Button
                onClick={handleContinuarParaPagamento}
                disabled={avancandoPagamento}
                className="flex-1 gap-2"
              >
                {avancandoPagamento && <Loader2 size={16} className="animate-spin" />}
                {avancandoPagamento ? 'Avançando...' : 'Continuar para pagamento'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3 — Pagamento: Payment Brick do Mercado Pago (Parte 2, Fase 5) */}
      {step === 3 && reserva && medicoSelecionado && dataHoraReserva && (
        <AgendamentoPagamentoStep
          consultaId={reserva.consultaId}
          publicKey={publicKeyMercadoPago}
          onConfirmado={handlePagamentoConfirmado}
          medicoNome={medicoSelecionado.nome}
          dataHora={dataHoraReserva}
          valor={reserva.valor}
          moeda={reserva.moeda}
          expiraEm={reserva.expiraEm}
          onExpirar={handleReservaExpirada}
        />
      )}

      {/* Histórico/resumo — sempre visível, independente da etapa atual */}
      <AgendamentoHistorico items={historico} />
    </div>
  );
}
