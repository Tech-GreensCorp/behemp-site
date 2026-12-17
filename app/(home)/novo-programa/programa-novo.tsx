'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { linkWhatsApp } from '../_novas/dados';
import { Icone, Seta } from '../_novas/icones';
import { Rodape, Topo } from '../_novas/topo';

const REQUISITOS = [
  'Tenho prescrição médica válida',
  'Tenho indicação clínica compatível',
  'Consigo apresentar os documentos',
  'Comprovo renda dentro dos critérios',
];

const DOCUMENTOS = [
  'Documento de identificação',
  'Comprovante de residência',
  'Prescrição médica e relatório clínico',
  'Exames, quando necessários',
  'Comprovante de renda',
  'Outros documentos que a equipe solicitar',
];

/** Regulamento do programa (app/(public)/programa-acesso-solidario), nas dúvidas mais comuns. */
const DUVIDAS: [string, ReactNode][] = [
  [
    'Quem tem prioridade?',
    <p key="p">
      Pacientes com doenças raras, epilepsia refratária, autismo (TEA), paralisia cerebral, doenças
      neurodegenerativas, dor crônica refratária, pacientes oncológicos e outras condições aprovadas
      pela comissão técnica.
    </p>,
  ],
  [
    'Quais documentos preciso enviar?',
    <ul key="d">
      {DOCUMENTOS.map((d) => (
        <li key={d}>{d}</li>
      ))}
    </ul>,
  ],
  [
    'Como a Fundação avalia meu caso?',
    <p key="a">
      A análise é individual e considera a renda familiar, a composição da família, a situação de
      vulnerabilidade e a indicação clínica. Os critérios são técnicos e iguais para todos.
    </p>,
  ],
  [
    'Quais benefícios posso receber?',
    <p key="b">
      Conforme a disponibilidade do programa: acesso subsidiado aos medicamentos, apoio técnico,
      orientação farmacêutica, acompanhamento educacional e suporte ao uso correto da medicação.
    </p>,
  ],
  [
    'Quais são minhas responsabilidades?',
    <ul key="r">
      <li>Usar o medicamento conforme a prescrição</li>
      <li>Manter os dados atualizados e comunicar mudanças de renda</li>
      <li>Comparecer às avaliações e enviar documentos quando solicitado</li>
      <li>Usar os produtos só para o próprio tratamento</li>
    </ul>,
  ],
  [
    'O benefício pode ser encerrado?',
    <p key="e">
      Sim, por pedido do próprio paciente, perda dos critérios de elegibilidade, uso inadequado,
      descumprimento do regulamento ou fim do tratamento médico. A participação é revista
      periodicamente.
    </p>,
  ],
];

const COMPROMISSOS = [
  'Transparência',
  'Impessoalidade',
  'Responsabilidade social',
  'Rastreabilidade',
  'Compliance',
  'Proteção de dados',
];

export function ProgramaNovo() {
  const [marcados, setMarcados] = useState<boolean[]>(REQUISITOS.map(() => false));
  const [aberta, setAberta] = useState(0);
  const n = marcados.filter(Boolean).length;
  const todos = n === REQUISITOS.length;

  const resultado =
    n === 0
      ? 'Marque os itens acima para ver o resultado.'
      : todos
        ? 'Ótimo! Você cumpre os requisitos básicos. O próximo passo é a triagem, onde a Fundação avalia o seu caso.'
        : `${n} de ${REQUISITOS.length} itens. Mesmo sem todos, a triagem gratuita orienta você sobre o que falta, como conseguir a prescrição, por exemplo.`;

  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo atual="programa" />
        <main className="largura conteudo">
          <section className="topo-bloco">
            <div className="cartaz">
              <span className="parc">Greens Pharmaceutical + Fundação Be4Hope</span>
              <div>
                <h1>
                  Programa de Acesso <em>Solidário.</em>
                </h1>
                <p>
                  Acesso responsável, ético e transparente à Medicina Endocanabinoide para pacientes
                  em vulnerabilidade social ou econômica.
                </p>
              </div>
            </div>
            <form className="checagem" onSubmit={(e) => e.preventDefault()}>
              <h2>
                Será que posso <em>participar?</em>
              </h2>
              <p>Marque o que já vale para você:</p>
              <div className="itens">
                {REQUISITOS.map((t, i) => (
                  <label key={t}>
                    <input
                      type="checkbox"
                      checked={marcados[i]}
                      onChange={(e) =>
                        setMarcados((m) => m.map((v, k) => (k === i ? e.target.checked : v)))
                      }
                    />
                    <span className="caixa">
                      <Icone nome="certo" tamanho={16} />
                    </span>
                    {t}
                  </label>
                ))}
              </div>
              <div className="progresso" aria-hidden="true">
                <i style={{ width: `${(n / REQUISITOS.length) * 100}%` }} />
              </div>
              <div className={`resultado${todos ? ' ok' : ''}`} aria-live="polite">
                {resultado}
              </div>
              <Link className="botao grande" href="/nova-triagem">
                {todos ? 'Fazer minha triagem agora' : 'Começar pela triagem gratuita'} <Seta />
              </Link>
            </form>
          </section>

          <section className="faq">
            <div className="lado">
              <span className="rotulo">Tudo sobre o programa</span>
              <h2>
                Respostas claras, <em>sem letra miúda.</em>
              </h2>
              <p>O regulamento completo, organizado nas dúvidas mais comuns das famílias.</p>
              <Link
                className="botao escuro"
                href="/programa-acesso-solidario"
                style={{ marginTop: 22 }}
              >
                Ler o regulamento completo
              </Link>
            </div>
            <div className="acordeao">
              {DUVIDAS.map(([pergunta, resposta], i) => (
                <details key={pergunta} open={aberta === i}>
                  <summary
                    onClick={(e) => {
                      e.preventDefault();
                      setAberta(aberta === i ? -1 : i);
                    }}
                  >
                    {pergunta}
                  </summary>
                  <div>{resposta}</div>
                </details>
              ))}
            </div>
          </section>

          <section className="comp">
            <span className="rotulo" style={{ color: 'var(--sun)' }}>
              Nossos compromissos
            </span>
            <div className="chips">
              {COMPROMISSOS.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            <p>
              Nenhum paciente tem benefício garantido automaticamente: toda concessão depende da
              análise de elegibilidade.
            </p>
            <div className="acoes">
              <Link className="botao" href="/nova-triagem">
                Iniciar triagem gratuita <Seta />
              </Link>
              <a
                className="botao contorno"
                href={linkWhatsApp(
                  'Olá! Tenho dúvidas sobre o Programa de Acesso Solidário da Be4Hope.',
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tirar dúvidas no WhatsApp
              </a>
            </div>
          </section>
        </main>
        <Rodape />
      </div>
    </div>
  );
}
