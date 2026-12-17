/**
 * Quem tem plano de saúde (convênio médico), lido das respostas de uma triagem — função pura.
 *
 * Existe para o filtro "Com plano / Sem plano" de `/admin/triagens`. As respostas moram num
 * JSON flexível (`triagens.dados`) e o dado nasceu em duas formas:
 *
 *   • formulário atual — `convenio_medico`: radio "Sim" | "Não" (obrigatório);
 *   • triagens históricas importadas do Elementor — a pergunta inteira vira a chave:
 *     `'Possuí convênio médico?'` (mesma resposta Sim/Não) e
 *     `'Possui plano de saúde? Se sim, qual?'` (TEXTO LIVRE: o nome do plano, ou uma negativa).
 *
 * ⚠️ Regra de leitura do texto livre (a única que NÃO é literal): vazio → não informado;
 * começa com "não"/"nenhum"/"n/a" → sem plano; qualquer outro texto → com plano (alguém escreveu um
 * nome). É uma leitura do que a pessoa digitou, não uma validação do plano.
 *
 * `'nao_informado'` é um estado PRÓPRIO — nunca vira "sem plano" em silêncio: quem não respondeu
 * não é quem respondeu que não tem.
 */

export type Convenio = 'sim' | 'nao' | 'nao_informado';

/** As chaves, na ordem de preferência. Exportadas para o guarda conferi-las contra o formulário. */
export const CHAVE_CONVENIO_ATUAL = 'convenio_medico';
export const CHAVE_CONVENIO_HISTORICA = 'Possuí convênio médico?';
export const CHAVE_PLANO_HISTORICA = 'Possui plano de saúde? Se sim, qual?';

function normalizar(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  return valor
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

/** Resposta de radio: "Sim"/"Não" (com variações de caixa e acento). Outra coisa → null. */
function simOuNao(valor: unknown): Convenio | null {
  const v = normalizar(valor);
  if (v === 'sim' || v === 's') return 'sim';
  if (v === 'nao' || v === 'n') return 'nao';
  return null;
}

/** Texto livre: o nome de um plano, ou uma negativa. */
function textoLivre(valor: unknown): Convenio {
  const v = normalizar(valor);
  if (!v || v === '-' || v === '--') return 'nao_informado';
  if (/^(nao|nenhum|nenhuma|n\/a|na)\b/.test(v)) return 'nao';
  return 'sim';
}

export function convenioDaTriagem(dados: Record<string, unknown> | null | undefined): Convenio {
  if (!dados) return 'nao_informado';

  const atual = simOuNao(dados[CHAVE_CONVENIO_ATUAL]);
  if (atual) return atual;

  const historica = simOuNao(dados[CHAVE_CONVENIO_HISTORICA]);
  if (historica) return historica;

  // Só chega ao texto livre quem não tem a pergunta de Sim/Não respondida.
  return textoLivre(dados[CHAVE_PLANO_HISTORICA]);
}
