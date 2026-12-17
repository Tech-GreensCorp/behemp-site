import { z } from 'zod';
import { destinoInternoSeguro } from '@/lib/auth/destino-interno';

/**
 * A INTENÇÃO DE AGENDAR — o que a pessoa escolheu ANTES de ter conta.
 *
 * Função pura: sem `db`, sem `auth`, sem `next/*` (convenção de `lib/<dominio>/`).
 *
 * 🔴 POR QUE A ESCOLHA VIAJA NA URL E NÃO NO BANCO. No agendamento público a pessoa escolhe
 * médico e horário ANTES de existir conta. Gravar uma reserva (ou um "pré-usuário") nesse
 * momento criaria exatamente o que o pedido proíbe: usuário e consulta órfãos de quem
 * desistiu antes de pagar — e um horário preso por alguém que nem provou ter o e-mail. A
 * escolha é só uma intenção: dois identificadores que não são dado pessoal. A reserva
 * (`reservarConsulta`) só nasce depois de login, e por clique explícito na tela de revisão.
 *
 * ⚠️ NADA PESSOAL VAI NA URL: URL cai em histórico do navegador, log de proxy e cabeçalho
 * `Referer`. Por isso as observações (texto livre, possivelmente clínico) NÃO entram aqui —
 * são pedidas depois do login, na revisão.
 */

/** Rota pública onde qualquer pessoa vê os médicos e escolhe o horário. */
export const ROTA_AGENDAR_PUBLICO = '/agendamento';

/** Rota autenticada que revisa a intenção e leva ao pagamento (a mesma do fluxo logado). */
export const ROTA_AGENDAMENTO_LOGADO = '/paciente/agendamento';

export const intencaoDeAgendamentoSchema = z.object({
  medicoId: z.string().min(1).max(64),
  /** ISO 8601 em UTC, como `Date#toISOString` produz. */
  dataHora: z.string().datetime(),
});

export type IntencaoDeAgendamento = z.infer<typeof intencaoDeAgendamentoSchema>;

/** Nomes dos parâmetros de URL — um só lugar, para quem escreve e quem lê não divergirem. */
const PARAM_MEDICO = 'medico';
const PARAM_QUANDO = 'quando';

type ValorDeParametro = string | string[] | undefined;

/**
 * Lê a intenção dos `searchParams`. Devolve `null` para QUALQUER coisa que não seja
 * exatamente um médico e uma data ISO válidos — URL é entrada do usuário, e a ausência de
 * intenção é o caso normal (quem abre `/paciente/agendamento` sem ter vindo do público).
 */
export function lerIntencao(params: {
  [PARAM_MEDICO]?: ValorDeParametro;
  [PARAM_QUANDO]?: ValorDeParametro;
}): IntencaoDeAgendamento | null {
  const medico = params[PARAM_MEDICO];
  const quando = params[PARAM_QUANDO];
  // Parâmetro repetido (`?medico=a&medico=b`) chega como array: ambíguo, então recusa.
  if (typeof medico !== 'string' || typeof quando !== 'string') return null;

  const parsed = intencaoDeAgendamentoSchema.safeParse({ medicoId: medico, dataHora: quando });
  if (!parsed.success) return null;

  // Data que já passou não é intenção: é um link velho.
  if (new Date(parsed.data.dataHora).getTime() <= Date.now()) return null;

  return parsed.data;
}

/** O caminho que o paciente volta a abrir depois de entrar ou criar a conta. */
export function linkDeRetomada(intencao: IntencaoDeAgendamento): string {
  const q = new URLSearchParams({
    [PARAM_MEDICO]: intencao.medicoId,
    [PARAM_QUANDO]: intencao.dataHora,
  });
  return `${ROTA_AGENDAMENTO_LOGADO}?${q.toString()}`;
}

/** `/entrar` com a volta embutida. O destino é codificado: é um parâmetro, não parte do caminho. */
export function linkParaEntrar(intencao: IntencaoDeAgendamento): string {
  return `/entrar?redirect_url=${encodeURIComponent(destinoInternoSeguro(linkDeRetomada(intencao)))}`;
}
