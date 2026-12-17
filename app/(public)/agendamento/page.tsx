import type { Metadata } from 'next';
import { AgendamentoPublico } from '@/components/shared/agendamento-publico';

export const metadata: Metadata = {
  title: 'Agendar consulta',
  description:
    'Escolha seu médico, a data e o horário da teleconsulta na Be4Hope. Você só entra ou cria a conta depois de escolher.',
};

/**
 * Agendamento público — a vitrine de médicos e horários, sem login. Não grava nada: a
 * escolha segue como intenção na URL e a reserva só nasce em `/paciente/agendamento`,
 * depois do login e de uma revisão (ver `components/shared/agendamento-publico.tsx`).
 */
export default function AgendarPage() {
  return <AgendamentoPublico />;
}
