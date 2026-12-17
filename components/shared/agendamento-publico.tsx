'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, LogIn, ShieldCheck, UserPlus, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { listarMedicosDisponiveis } from '@/app/(public)/_actions/agendamento';
import { AgendamentoCadastro } from '@/components/shared/agendamento-cadastro';
import { AgendamentoEntrada } from '@/components/shared/agendamento-entrada';
import { AgendamentoEtapas, ETAPAS_PUBLICO } from '@/components/shared/agendamento-etapas';
import { formatarValor } from '@/components/shared/agendamento-historico';
import { AgendamentoPerfilHorarios } from '@/components/shared/agendamento-horarios';
import {
  AgendamentoListaMedicos,
  AvatarDoMedico,
  type MedicoAgendamento,
} from '@/components/shared/agendamento-medicos';
import { linkDeRetomada, type IntencaoDeAgendamento } from '@/lib/agendamento/intencao';

/**
 * Agendamento público (`/agendamento`) — a vitrine, sem login.
 *
 * 🔴 ESTE COMPONENTE NÃO GRAVA NADA NO BANCO. Ele lista médicos e horários (leituras públicas)
 * e, ao "Continuar", monta uma INTENÇÃO (médico + horário) que viaja na URL. A conta é criada
 * no próprio passo de identificação (`AgendamentoCadastro`, via Clerk, só depois do código do
 * e-mail). Reservar horário (`reservarConsulta`) exige conta e acontece em
 * `/paciente/agendamento`, depois de uma tela de revisão — assim quem desiste no meio não deixa
 * usuário nem consulta órfãos, e ninguém trava o horário sem ter provado o próprio e-mail.
 *
 * Etapas (as mesmas do indicador): 0 Médico → 1 Data/Hora → 2 Identificação (entrar ou criar
 * conta, só se não logado). Quem já tem sessão pula a 2 e vai direto à revisão.
 *
 * LAYOUT: todas as etapas usam a MESMA casca — altura mínima de uma tela (menos o cabeçalho),
 * conteúdo centralizado na vertical e na horizontal, e o indicador de etapas no topo. É isso
 * que mantém altura e alinhamento iguais ao trocar de etapa.
 */
export function AgendamentoPublico() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [modo, setModo] = useState<'escolha' | 'cadastro' | 'login'>('escolha');
  const [medicos, setMedicos] = useState<MedicoAgendamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [medicoSelecionado, setMedicoSelecionado] = useState<MedicoAgendamento | null>(null);
  const [dataSelecionada, setDataSelecionada] = useState<Date | undefined>();
  const [horarioSelecionado, setHorarioSelecionado] = useState<string | null>(null);
  const [indo, setIndo] = useState(false);

  useEffect(() => {
    let cancelado = false;
    listarMedicosDisponiveis().then((res) => {
      if (cancelado) return;
      if (res.sucesso && res.dados) setMedicos(res.dados);
      setCarregando(false);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  function handleSelecionarMedico(medico: MedicoAgendamento) {
    if (!medico.agendavel) return;
    setMedicoSelecionado(medico);
    setDataSelecionada(undefined);
    setHorarioSelecionado(null);
    setStep(1);
  }

  function dataHoraEscolhida(): Date | null {
    if (!dataSelecionada || !horarioSelecionado) return null;
    const [hora, minuto] = horarioSelecionado.split(':');
    const dataHora = new Date(dataSelecionada);
    dataHora.setHours(parseInt(hora), parseInt(minuto), 0, 0);
    return dataHora;
  }

  const dataHora = dataHoraEscolhida();
  const intencao: IntencaoDeAgendamento | null =
    medicoSelecionado && dataHora
      ? { medicoId: medicoSelecionado.id, dataHora: dataHora.toISOString() }
      : null;

  function handleContinuar() {
    if (!intencao) return;
    if (isSignedIn) {
      // Sessão já existe: não há o que pedir, vai direto à revisão.
      setIndo(true);
      router.push(linkDeRetomada(intencao));
      return;
    }
    setModo('escolha');
    setStep(2);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-6xl flex-col justify-center gap-4 px-4 py-4 sm:px-6 sm:py-5">
      <h1 className="sr-only">Agende sua consulta</h1>

      <AgendamentoEtapas etapas={ETAPAS_PUBLICO} atual={step} />

      {/* Resumo do que foi escolhido, na etapa de identificação (padrão do fluxo de referência). */}
      {step === 2 && medicoSelecionado && dataHora && (
        <ResumoDaEscolha medico={medicoSelecionado} dataHora={dataHora} />
      )}

      <div className="w-full">
        {step === 0 && (
          <AgendamentoListaMedicos
            medicos={medicos}
            carregando={carregando}
            onSelecionar={handleSelecionarMedico}
          />
        )}

        {step === 1 && medicoSelecionado && (
          <AgendamentoPerfilHorarios
            key={medicoSelecionado.id}
            medico={medicoSelecionado}
            dataSelecionada={dataSelecionada}
            horarioSelecionado={horarioSelecionado}
            reservando={indo || !isLoaded}
            onSelecionarHorario={(data, horario) => {
              setDataSelecionada(data);
              setHorarioSelecionado(horario);
            }}
            onReservar={handleContinuar}
            onVoltar={() => setStep(0)}
          />
        )}

        {step === 2 && intencao && modo === 'escolha' && (
          <Card className="mx-auto w-full max-w-xl rounded-2xl border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Falta pouco para confirmar seu horário</CardTitle>
              <p className="text-muted-foreground text-left! text-sm">
                Entre ou crie sua conta para revisar o agendamento e seguir para o pagamento.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  onClick={() => setModo('cadastro')}
                  className="btn-pill h-11 gap-2 text-sm font-semibold"
                >
                  <UserPlus size={16} />
                  Criar minha conta
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setModo('login')}
                  className="btn-pill h-11 gap-2 text-sm font-semibold"
                >
                  <LogIn size={16} />
                  Já tenho conta
                </Button>
              </div>

              <div className="text-muted-foreground flex items-start gap-2 text-xs">
                <ShieldCheck size={14} className="mt-0.5 shrink-0" />
                <p className="text-left!">
                  O horário só é reservado quando você confirma, na tela de revisão. Depois disso
                  você tem um prazo para pagar; se não pagar, ele volta a ficar livre sozinho.
                </p>
              </div>

              <Button variant="ghost" onClick={() => setStep(1)} className="w-full text-sm">
                Escolher outro horário
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && intencao && modo === 'cadastro' && (
          <AgendamentoCadastro
            intencao={intencao}
            onVoltar={() => setModo('escolha')}
            onJaTenhoConta={() => setModo('login')}
          />
        )}

        {step === 2 && intencao && modo === 'login' && (
          <AgendamentoEntrada
            intencao={intencao}
            onCriarConta={() => setModo('cadastro')}
            onVoltar={() => setModo('escolha')}
          />
        )}
      </div>
    </div>
  );
}

/** Barra com médico, horário e valor — o que a pessoa está prestes a confirmar. */
function ResumoDaEscolha({ medico, dataHora }: { medico: MedicoAgendamento; dataHora: Date }) {
  return (
    <div className="border-border/60 bg-card mx-auto flex w-full max-w-xl flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <AvatarDoMedico
          nome={medico.nome}
          avatarUrl={medico.avatarUrl}
          className="h-11 w-11 text-sm"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{medico.nome}</p>
          <p className="text-muted-foreground flex items-center gap-1.5 text-left! text-xs">
            <CalendarDays size={12} className="shrink-0" />
            <span className="first-letter:uppercase">
              {format(dataHora, "EEEE, dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
            </span>
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 sm:block sm:text-right">
        <p className="text-muted-foreground flex items-center gap-1 text-left! text-xs sm:justify-end">
          <Video size={12} /> Consulta online
        </p>
        {medico.valorConsulta !== null && (
          <p className="text-left! text-sm font-semibold sm:text-right!">
            R$ {formatarValor(medico.valorConsulta)}
          </p>
        )}
      </div>
    </div>
  );
}
