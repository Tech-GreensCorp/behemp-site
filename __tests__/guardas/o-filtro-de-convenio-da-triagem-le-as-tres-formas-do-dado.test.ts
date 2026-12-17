import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  CHAVE_CONVENIO_ATUAL,
  CHAVE_CONVENIO_HISTORICA,
  CHAVE_PLANO_HISTORICA,
  convenioDaTriagem,
} from '@/lib/triagens/convenio';
import { ROTULOS_DA_TRIAGEM } from '@/lib/triagens/rotulos-da-triagem';
import { semComentarios } from './_apoio/codigo';

/**
 * 🔴 O FILTRO "COM PLANO / SEM PLANO" DA TRIAGEM LÊ AS TRÊS FORMAS EM QUE O DADO EXISTE.
 *
 * `triagens.dados` é JSON flexível, e a pergunta do convênio nasceu em três formas: a chave do
 * formulário atual (`convenio_medico`, Sim/Não) e duas chaves históricas do Elementor (uma
 * Sim/Não, outra texto livre com o nome do plano). Um filtro que lesse só a primeira daria
 * "sem plano" para toda triagem antiga — e quem não respondeu não é quem disse que não tem.
 *
 * ⚠️ Cada caso derruba um elo; a prova é por sabotagem.
 */

const RAIZ = join(__dirname, '..', '..');
const ler = (p: string) => readFileSync(join(RAIZ, p), 'utf8');

const PAGINA = semComentarios(ler('app/(admin)/admin/triagens/page.tsx'));
const FORMULARIO = ler('components/shared/triagem-form.tsx');

describe('convenioDaTriagem', () => {
  it.each([
    [{ convenio_medico: 'Sim' }, 'sim'],
    [{ convenio_medico: 'Não' }, 'nao'],
    [{ convenio_medico: 'nao' }, 'nao'],
    [{ convenio_medico: ' SIM ' }, 'sim'],
    [{ 'Possuí convênio médico?': 'Sim' }, 'sim'],
    [{ 'Possuí convênio médico?': 'Não' }, 'nao'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Unimed' }, 'sim'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Bradesco Saúde' }, 'sim'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Não' }, 'nao'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Não possuo' }, 'nao'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Nenhum' }, 'nao'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'N/A' }, 'nao'],
    [{ 'Possui plano de saúde? Se sim, qual?': 'Nacional Saúde' }, 'sim'],
  ])('%j → %s', (dados, esperado) => {
    expect(convenioDaTriagem(dados)).toBe(esperado);
  });

  it('quem não respondeu é "não informado" — nunca "sem plano" em silêncio', () => {
    expect(convenioDaTriagem({})).toBe('nao_informado');
    expect(convenioDaTriagem(null)).toBe('nao_informado');
    expect(convenioDaTriagem(undefined)).toBe('nao_informado');
    expect(convenioDaTriagem({ convenio_medico: '' })).toBe('nao_informado');
    expect(convenioDaTriagem({ convenio_medico: 'talvez' })).toBe('nao_informado');
    expect(convenioDaTriagem({ 'Possui plano de saúde? Se sim, qual?': '  ' })).toBe(
      'nao_informado',
    );
    expect(convenioDaTriagem({ convenio_medico: 123 as unknown as string })).toBe('nao_informado');
  });

  it('a resposta Sim/Não vence o texto livre quando as duas existem', () => {
    expect(
      convenioDaTriagem({
        convenio_medico: 'Não',
        'Possui plano de saúde? Se sim, qual?': 'Unimed',
      }),
    ).toBe('nao');
  });
});

describe('as chaves lidas são as que existem de verdade', () => {
  it('a chave atual é o id do campo de convênio do formulário, com opções Sim/Não', () => {
    expect(FORMULARIO).toContain(`id: '${CHAVE_CONVENIO_ATUAL}'`);
    const trecho = FORMULARIO.slice(FORMULARIO.indexOf(`id: '${CHAVE_CONVENIO_ATUAL}'`));
    expect(trecho.slice(0, 260)).toMatch(/opcoes: \['Sim', 'Não'\]/);
  });

  it('as duas históricas estão no vocabulário de rótulos da triagem', () => {
    expect(ROTULOS_DA_TRIAGEM[CHAVE_CONVENIO_ATUAL]).toBeTruthy(); // vacuidade
    expect(ROTULOS_DA_TRIAGEM[CHAVE_CONVENIO_HISTORICA]).toBeTruthy();
    expect(ROTULOS_DA_TRIAGEM[CHAVE_PLANO_HISTORICA]).toBeTruthy();
  });
});

describe('a tela de triagens usa o filtro', () => {
  it('filtra pelo helper, e o resultado entra nas dependências do useMemo', () => {
    expect(PAGINA).toMatch(
      /import \{ convenioDaTriagem, type Convenio \} from '@\/lib\/triagens\/convenio'/,
    );
    expect(PAGINA).toMatch(
      /filtroConvenio !== 'todos' && convenioDaTriagem\(t\.dados\) !== filtroConvenio/,
    );
    expect(PAGINA).toMatch(/\[todasTriagens, busca, filtroStatus, filtroConvenio\]/);
  });

  it('oferece as três respostas (com, sem, não informado), cada uma com contagem', () => {
    for (const v of ['sim', 'nao', 'nao_informado']) {
      expect(PAGINA, v).toMatch(
        new RegExp(`value: '${v}', label: \`[^\`]*\\$\\{contagemConvenio\\.${v}\\}`),
      );
    }
  });

  it('"Limpar filtros" e a mensagem de vazio também respeitam o filtro novo', () => {
    expect(PAGINA).toMatch(/setFiltroConvenio\('todos'\)/);
    expect(PAGINA.match(/filtroConvenio !== 'todos'/g)?.length).toBeGreaterThanOrEqual(4);
  });

  it('mudar o filtro volta à primeira página', () => {
    expect(PAGINA).toMatch(/\}, \[busca, filtroStatus, filtroConvenio\]\);/);
  });
});
