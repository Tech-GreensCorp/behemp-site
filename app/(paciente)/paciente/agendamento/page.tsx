import { auth } from '@clerk/nextjs/server';
import { and, eq, isNull } from 'drizzle-orm';
import { AgendamentoWizard } from '@/components/shared/agendamento-wizard';
import { obterEstadoAgendamentoPaciente } from '@/app/(public)/_actions/agendamento';
import { PageHeader } from '@/components/shared/page-header';
import { publicKeyDoBrick } from '@/lib/mercadopago/public-key';
import { lerIntencao } from '@/lib/agendamento/intencao';
import { db } from '@/lib/db';
import { users } from '@/db/schema';

/**
 * Agendamento do paciente logado. Protegida pelo layout de `(paciente)`, que redireciona
 * quem não é paciente/admin. A vitrine pública (sem login) é `/agendamento`, que termina aqui.
 *
 * Server Component: a etapa do wizard e a reserva ativa vêm do banco a cada carregamento
 * (`obterEstadoAgendamentoPaciente`), não só do estado local do componente — reload ou
 * saída da tela não faz o paciente perder uma reserva em andamento.
 *
 * `?medico=…&quando=…` é a INTENÇÃO escolhida em `/agendamento` (ver `lib/agendamento/intencao.ts`).
 * Ela só abre a tela de revisão; não reserva nada. E uma reserva ativa vence a intenção.
 */
export default async function PacienteAgendamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ [chave: string]: string | string[] | undefined }>;
}) {
  const estado = await obterEstadoAgendamentoPaciente();
  const intencao = lerIntencao(await searchParams);

  // Só quem veio com intenção precisa ver os próprios dados na revisão — e são os dele.
  let pacienteDaRevisao: { nome: string; email: string; telefone: string | null } | null = null;
  if (intencao) {
    const { userId } = await auth();
    if (userId) {
      const [u] = await db
        .select({ nome: users.nome, email: users.email, telefone: users.telefone })
        .from(users)
        .where(and(eq(users.clerkId, userId), isNull(users.deletedAt)))
        .limit(1);
      pacienteDaRevisao = u ?? null;
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agendamento"
        title="Agende sua consulta"
        description="Escolha o médico, a data e o horário para a sua teleconsulta."
      />

      <AgendamentoWizard
        reservaAtivaInicial={estado.dados?.reservaAtiva ?? null}
        historicoInicial={estado.dados?.historico ?? []}
        publicKeyMercadoPago={publicKeyDoBrick()}
        intencaoInicial={intencao}
        pacienteDaRevisao={pacienteDaRevisao}
      />
    </div>
  );
}
