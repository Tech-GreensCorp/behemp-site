import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { lerIntencao, linkDeRetomada, linkParaEntrar } from '@/lib/agendamento/intencao';
import { destinoInternoSeguro } from '@/lib/auth/destino-interno';
import { traduzirErroDoClerk } from '@/lib/auth/erro-do-clerk';
import { semComentarios } from './_apoio/codigo';

/**
 * 🔴 O AGENDAMENTO PÚBLICO SÓ GRAVA DEPOIS DA CONTA (ADR-0033).
 *
 * O pedido: qualquer pessoa vê médicos e horários, escolhe um, e só então entra ou cria conta;
 * abandonar no meio NÃO pode deixar usuário nem consulta duplicados ou órfãos. O que sustenta
 * isso é uma ordem, e é ela que este guarda trava:
 *
 *   1. `/agendamento` (pública) só LÊ. A escolha vira uma INTENÇÃO na URL (médico + horário).
 *   2. O cadastro é feito NA etapa de identificação (`AgendamentoCadastro`), pelo Clerk — a
 *      conta nasce na confirmação do e-mail, e o e-mail é único lá. O login reaproveita `/entrar`.
 *   3. `/paciente/agendamento` mostra uma REVISÃO. Só o clique em "Reservar" cria a reserva.
 *   4. Reserva ativa vence a intenção, e reservar de novo o mesmo horário devolve a própria.
 *
 * ⚠️ Cada caso derruba um desses elos. A prova é por sabotagem, no fim do PR.
 */

const RAIZ = join(__dirname, '..', '..');
const ler = (p: string) => readFileSync(join(RAIZ, p), 'utf8');

const MIDDLEWARE = semComentarios(ler('middleware.ts'));
const PUBLICO = semComentarios(ler('components/shared/agendamento-publico.tsx'));
const PAGINA_PUBLICA = semComentarios(ler('app/(public)/agendamento/page.tsx'));
const WIZARD = semComentarios(ler('components/shared/agendamento-wizard.tsx'));
const REVISAO = semComentarios(ler('components/shared/agendamento-revisao.tsx'));
const REGISTRAR_SE = semComentarios(ler('app/(auth)/registrar-se/[[...sign-up]]/page.tsx'));
const CADASTRO_INLINE = semComentarios(ler('components/shared/agendamento-cadastro.tsx'));
const ENTRADA_INLINE = semComentarios(ler('components/shared/agendamento-entrada.tsx'));
const FORM_ENTRADA = semComentarios(ler('components/auth/formulario-de-entrada.tsx'));
const ETAPAS = semComentarios(ler('components/shared/agendamento-etapas.tsx'));
const ACTIONS = semComentarios(ler('app/(public)/_actions/agendamento.ts'));
const NAVBAR = semComentarios(ler('components/shared/navbar.tsx'));
const NAV_HOME = semComentarios(ler('app/(home)/_components/nav-da-home.tsx'));

/** O corpo de cada `useEffect(...)`, por contagem de parênteses. */
function corposDeEffect(fonte: string): string[] {
  const corpos: string[] = [];
  let de = 0;
  for (;;) {
    const i = fonte.indexOf('useEffect(', de);
    if (i < 0) return corpos;
    let nivel = 0;
    let j = i + 'useEffect'.length;
    for (; j < fonte.length; j++) {
      if (fonte[j] === '(') nivel++;
      else if (fonte[j] === ')' && --nivel === 0) break;
    }
    corpos.push(fonte.slice(i, j + 1));
    de = j;
  }
}

describe('o agendamento público só grava depois da conta', () => {
  describe('1. a vitrine é pública e só lê', () => {
    it('`/agendamento` está nas rotas públicas do middleware', () => {
      expect(MIDDLEWARE).toMatch(/^\s*'\/agendamento',/m);
    });

    it('…e a área logada NÃO foi aberta junto (a reserva continua exigindo sessão)', () => {
      const publicas = MIDDLEWARE.slice(
        MIDDLEWARE.indexOf('createRouteMatcher(['),
        MIDDLEWARE.indexOf(']);'),
      );
      expect(publicas).toContain("'/entrar(.*)'"); // vacuidade: o recorte é a lista certa
      expect(publicas).not.toMatch(/'\/paciente/);
    });

    it('a vitrine importa das actions SÓ funções `listar*`', () => {
      const importado = [
        ...PUBLICO.matchAll(
          /import\s*\{([^}]*)\}\s*from\s*'@\/app\/\(public\)\/_actions\/agendamento'/g,
        ),
      ].flatMap((m) =>
        m[1]
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean),
      );

      expect(importado.length).toBeGreaterThan(0); // vacuidade
      for (const nome of importado) expect(nome, nome).toMatch(/^listar/);
    });

    it('a vitrine não reserva, não toca o banco e não guarda nada no navegador', () => {
      expect(PUBLICO).not.toMatch(/reservarConsulta|iniciarAguardoPagamento|confirmarAgendamento/);
      expect(PUBLICO).not.toMatch(/@\/lib\/db|@\/db\/schema/);
      expect(PUBLICO).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
      expect(PAGINA_PUBLICA).not.toMatch(/@\/lib\/db|@\/db\/schema|reservarConsulta/);
    });
  });

  describe('2. a intenção na URL é só médico + horário, e só aceita o que é válido', () => {
    const futuro = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();
    const intencao = { medicoId: 'abc123', dataHora: futuro };

    it('o link de retomada leva exatamente `medico` e `quando` — nada pessoal', () => {
      const url = new URL(linkDeRetomada(intencao), 'https://be4hope.org');
      expect(url.pathname).toBe('/paciente/agendamento');
      expect([...url.searchParams.keys()].sort()).toEqual(['medico', 'quando']);
    });

    it('entrar carrega a volta, como caminho interno seguro', () => {
      const url = new URL(linkParaEntrar(intencao), 'https://be4hope.org');
      expect(url.pathname).toBe('/entrar');
      const volta = url.searchParams.get('redirect_url');
      expect(volta).toBe(linkDeRetomada(intencao));
      expect(destinoInternoSeguro(volta)).toBe(volta);
    });

    it('lê de volta o que escreveu', () => {
      const url = new URL(linkDeRetomada(intencao), 'https://be4hope.org');
      const lido = lerIntencao({
        medico: url.searchParams.get('medico') ?? undefined,
        quando: url.searchParams.get('quando') ?? undefined,
      });
      expect(lido).toEqual(intencao);
    });

    it.each([
      ['sem parâmetros', {}],
      ['sem horário', { medico: 'abc' }],
      ['sem médico', { quando: futuro }],
      ['horário que não é data', { medico: 'abc', quando: 'amanhã' }],
      ['data sem fuso', { medico: 'abc', quando: '2030-01-01T10:00:00' }],
      ['horário que já passou', { medico: 'abc', quando: '2020-01-01T10:00:00.000Z' }],
      ['médico vazio', { medico: '', quando: futuro }],
      ['médico gigante', { medico: 'x'.repeat(65), quando: futuro }],
      ['parâmetro repetido', { medico: ['a', 'b'], quando: futuro }],
    ])('recusa: %s', (_nome, params) => {
      expect(lerIntencao(params as never)).toBeNull();
    });
  });

  describe('3. o cadastro só leva a caminho nosso', () => {
    it('`/registrar-se` confere o `redirect_url` — não o entrega cru ao `router.push`', () => {
      expect(REGISTRAR_SE).toMatch(
        /destinoInternoSeguro\(\s*searchParams\.get\('redirect_url'\)\s*\)/,
      );
      expect(REGISTRAR_SE).not.toMatch(/searchParams\.get\('redirect_url'\)\s*\|\|/);
    });
  });

  describe('3b. o cadastro é feito na própria etapa, e não leva a pessoa para fora do fluxo', () => {
    it('a vitrine e o cadastro não mandam para `/registrar-se`', () => {
      expect(PUBLICO).not.toMatch(/registrar-se/);
      expect(CADASTRO_INLINE).not.toMatch(/registrar-se/);
      expect(PUBLICO).toMatch(/<AgendamentoCadastro\b/);
    });

    it('quem cria a conta é o Clerk — o formulário não toca o banco nem reserva', () => {
      expect(CADASTRO_INLINE).toMatch(/useSignUp/);
      expect(CADASTRO_INLINE).toMatch(/signUp\.create\(/);
      expect(CADASTRO_INLINE).not.toMatch(/@\/lib\/db|@\/db\/schema/);
      expect(CADASTRO_INLINE).not.toMatch(
        /reservarConsulta|iniciarAguardoPagamento|confirmarAgendamento/,
      );
    });

    it('a senha não sai do formulário: nada de storage, log ou URL', () => {
      expect(CADASTRO_INLINE).not.toMatch(/localStorage|sessionStorage|document\.cookie|console\./);
      expect(CADASTRO_INLINE).not.toMatch(/linkDeRetomada\([^)]*(senha|email|nome|telefone)/);
    });

    it('depois do código, vai para a REVISÃO (o link de retomada), e só com a conta confirmada', () => {
      const confirmar = CADASTRO_INLINE.slice(
        CADASTRO_INLINE.indexOf('async function confirmarCodigo'),
      );
      expect(confirmar).toMatch(/attemptEmailAddressVerification/);
      expect(confirmar.indexOf("status !== 'complete'")).toBeGreaterThan(-1);
      expect(confirmar.indexOf('setActive')).toBeGreaterThan(
        confirmar.indexOf("status !== 'complete'"),
      );
      expect(confirmar.indexOf('router.push(linkDeRetomada(intencao))')).toBeGreaterThan(
        confirmar.indexOf('setActive'),
      );
    });

    it('"Corrigir meus dados" não chama `create` de novo com cadastro pendente', () => {
      expect(CADASTRO_INLINE).toMatch(/if \(pendente\) await signUp\.update\(/);
    });

    it('"Reenviar código" dá retorno e limpa o campo (cada reenvio invalida o anterior)', () => {
      const reenviar = CADASTRO_INLINE.slice(
        CADASTRO_INLINE.indexOf('async function reenviarCodigo'),
      );
      expect(reenviar).toMatch(/setCodigo\(''\)/);
      expect(reenviar).toMatch(/toast\.success\(/);
    });

    it('o elemento do CAPTCHA do Clerk está no formulário', () => {
      expect(CADASTRO_INLINE).toMatch(/id="clerk-captcha"/);
    });

    it.each([
      [{ code: 'form_identifier_exists' }, true, /já está em uso/],
      [{ errors: [{ code: 'form_identifier_exists' }] }, true, /já está em uso/],
      [{ code: 'form_password_length_too_short' }, false, /mínimo 8/],
      [
        { code: 'form_param_format_invalid', errors: [{ meta: { paramName: 'email_address' } }] },
        false,
        /e-mail válido/,
      ],
      [{ message: 'Incorrect code' }, false, /Código de verificação inválido/],
      [{}, false, /Ocorreu um erro/],
    ])('traduz o erro do Clerk %#', (erro, jaExiste, texto) => {
      const t = traduzirErroDoClerk(erro);
      expect(t.mensagem).toMatch(texto);
      expect(t.emailJaExiste).toBe(jaExiste);
    });
  });

  describe('3d. o login também é feito na própria etapa', () => {
    it('"Já tenho conta" troca de modo na página — nenhum link para `/entrar` na vitrine nem no cadastro', () => {
      expect(PUBLICO).not.toMatch(/linkParaEntrar|href=\{?['"`]?\/entrar/);
      expect(CADASTRO_INLINE).not.toMatch(/linkParaEntrar|href=\{?['"`]?\/entrar|\/entrar/);
      expect(PUBLICO).toMatch(/onClick=\{\(\) => setModo\('login'\)\}/);
      expect(PUBLICO).toMatch(/<AgendamentoEntrada\b/);
    });

    it('reaproveita o formulário OFICIAL de login — não há segunda implementação', () => {
      expect(ENTRADA_INLINE).toMatch(/<FormularioDeEntrada\b/);
      expect(ENTRADA_INLINE).not.toMatch(/useSignIn|signIn\.|entrarSemCodigo/);
    });

    it('depois de entrar vai para a REVISÃO, e o rodapé não leva a `/registrar-se`', () => {
      expect(ENTRADA_INLINE).toMatch(/destino=\{linkDeRetomada\(intencao\)\}/);
      expect(ENTRADA_INLINE).not.toMatch(/registrar-se/);
      expect(ENTRADA_INLINE).toMatch(/rodape=\{/);
    });

    it('a ÚNICA saída do fluxo é "Outras formas de entrar" (Google/esqueci a senha), e carrega a volta', () => {
      expect(ENTRADA_INLINE).toMatch(
        /onOutrasFormas=\{\(\) => router\.push\(linkParaEntrar\(intencao\)\)\}/,
      );
      expect([...ENTRADA_INLINE.matchAll(/router\.(push|replace)\(/g)]).toHaveLength(1);
    });

    it('o formulário oficial segue com o rodapé de sempre quando ninguém passa outro', () => {
      expect(FORM_ENTRADA).toMatch(/rodape === undefined/);
      expect(FORM_ENTRADA).toMatch(/href="\/registrar-se"/);
    });

    it('o e-mail que já existe leva ao login DENTRO do fluxo', () => {
      expect(CADASTRO_INLINE).toMatch(/onEntrar=\{emailJaExiste \? onJaTenhoConta : undefined\}/);
    });
  });

  describe('3c. um indicador de etapas só, e a mesma casca em todas as etapas', () => {
    it('vitrine e wizard usam o MESMO componente de etapas', () => {
      expect(PUBLICO).toMatch(/<AgendamentoEtapas\b/);
      expect(WIZARD).toMatch(/<AgendamentoEtapas\b/);
      // O wizard não voltou a desenhar o seu próprio indicador.
      expect(WIZARD).not.toMatch(/Step indicator|STEPS\b/);
    });

    it('as etapas do público seguem a ordem do fluxo, e o wizard usa essa lista quando vem de lá', () => {
      const rotulos = [
        ...ETAPAS.slice(ETAPAS.indexOf('ETAPAS_PUBLICO')).matchAll(/label: '([^']+)'/g),
      ].map((m) => m[1]);
      expect(rotulos).toEqual(['Médico', 'Data/Hora', 'Identificação', 'Revisão', 'Pagamento']);
      expect(WIZARD).toMatch(/veioDoPublico \? ETAPAS_PUBLICO : ETAPAS_LOGADO/);
      expect(WIZARD).toMatch(/veioDoPublico && step >= 2 \? step \+ 1 : step/);
    });

    it('a vitrine tem UMA casca: uma tela de altura, centralizada, para todas as etapas', () => {
      expect(PUBLICO.match(/min-h-\[calc\(100dvh-3rem\)\]/g)?.length).toBe(1);
      expect(PUBLICO).toMatch(/min-h-\[calc\(100dvh-3rem\)\][^"]*justify-center/);
    });
  });

  describe('4. só o clique reserva, uma reserva vence a intenção e reservar de novo não duplica', () => {
    it('a reserva é criada em UM lugar, e nenhum `useEffect` a chama', () => {
      expect(WIZARD.match(/reservarConsulta\(/g)?.length).toBe(1);
      const efeitos = corposDeEffect(WIZARD);
      expect(efeitos.length).toBeGreaterThan(0); // vacuidade
      for (const e of efeitos)
        expect(e).not.toMatch(/reservarConsulta\(|reservarHorario\(|handleConfirmarRevisao/);
    });

    it('`reservarHorario` só é chamada pelos dois cliques (reservar / confirmar a revisão)', () => {
      const chamadas = [...WIZARD.matchAll(/await reservarHorario\(\)/g)].length;
      expect(chamadas).toBe(2);
      expect(WIZARD).toMatch(/async function handleReservar\(\)[\s\S]*?reservarHorario\(\)/);
      expect(WIZARD).toMatch(
        /async function handleConfirmarRevisao\(\)[\s\S]*?reservarHorario\(\)/,
      );
    });

    it('o botão que reserva fica desabilitado enquanto reserva (duplo clique)', () => {
      expect(REVISAO).toMatch(/onClick=\{onConfirmar\}\s+disabled=\{confirmando\}/);
      expect(WIZARD).toMatch(/confirmando=\{reservando\}/);
    });

    it('uma reserva ativa vence a intenção', () => {
      expect(WIZARD).toMatch(/useState\(\(\) => !!intencaoInicial && !reservaAtivaInicial\)/);
      const efeito = WIZARD.indexOf('if (reservaAtivaInicial) return;');
      const usoDaIntencao = WIZARD.indexOf('retomarIntencao(lista');
      expect(efeito).toBeGreaterThan(-1);
      expect(usoDaIntencao).toBeGreaterThan(efeito);
    });

    it('reservar de novo o mesmo horário, pela mesma pessoa, devolve a reserva dela', () => {
      const ini = ACTIONS.indexOf('export async function reservarConsulta(');
      const fim = ACTIONS.indexOf('export async function', ini + 10);
      const corpo = ACTIONS.slice(ini, fim);
      const bloco = corpo.slice(corpo.indexOf("codigo === '23505'"));
      expect(bloco).toMatch(/eq\(consultas\.pacienteId, pacienteId\)/);
      expect(bloco).toMatch(/eq\(consultas\.status, 'reservada'\)/);
      expect(bloco).toMatch(/sucesso: true/);
    });
  });

  describe('5. o botão do cabeçalho tem uma chave, e ligado aparece só para quem não entrou', () => {
    it('Navbar: os dois links ficam no ramo "não logado" do `isSignedIn`', () => {
      const posicoes = [...NAVBAR.matchAll(/href="\/agendamento"/g)].map((m) => m.index!);
      expect(posicoes.length).toBe(2); // desktop e mobile
      for (const i of posicoes) {
        const aberturaDoTernario = NAVBAR.lastIndexOf('isSignedIn ? (', i);
        expect(aberturaDoTernario).toBeGreaterThan(-1);
        expect(NAVBAR.slice(aberturaDoTernario, i)).toContain(') : (');
      }
    });

    it('Home: os dois links dependem de `mostrarAgendar` (carregado e sem sessão)', () => {
      expect(NAV_HOME).toMatch(
        /mostrarAgendar\s*=\s*MOSTRAR_AGENDAR_NO_CABECALHO\s*&&\s*isLoaded\s*&&\s*!isSignedIn/,
      );
      expect(NAV_HOME.match(/mostrarAgendar && \(\s*<Link href="\/agendamento"/g)?.length).toBe(2);
    });

    it('Navbar: os dois links só existem atrás da chave `MOSTRAR_AGENDAR_NO_CABECALHO`', () => {
      expect(NAVBAR).toMatch(
        /import \{ MOSTRAR_AGENDAR_NO_CABECALHO \} from '@\/lib\/agendamento\/cabecalho'/,
      );
      const posicoes = [...NAVBAR.matchAll(/href="\/agendamento"/g)].map((m) => m.index!);
      expect(posicoes.length).toBe(2); // vacuidade: desktop e mobile
      for (const i of posicoes) {
        // A chave abre o bloco logo antes do link (nada entre os dois além de `(` e `<>`).
        const antes = NAVBAR.slice(Math.max(0, i - 160), i);
        expect(antes).toMatch(/MOSTRAR_AGENDAR_NO_CABECALHO && \(\s*(<>\s*)?<Link\s*$/);
      }
    });

    it('a chave é um booleano literal, num módulo sem efeito colateral', () => {
      const chave = semComentarios(ler('lib/agendamento/cabecalho.ts'));
      expect(chave).toMatch(/export const MOSTRAR_AGENDAR_NO_CABECALHO = (true|false);/);
      expect(chave).not.toMatch(/import |process\.env|window|document/);
    });

    it('esconder o botão não fecha a página: `/agendamento` segue pública', () => {
      expect(MIDDLEWARE).toMatch(/^\s*'\/agendamento',/m);
      expect(PAGINA_PUBLICA).toMatch(/<AgendamentoPublico\s*\/>/);
    });
  });
});
