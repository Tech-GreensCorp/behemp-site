import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Condicoes } from '../_components/condicoes';
import { WHATSAPP_URL } from '../_components/constantes';
import { Duvidas } from '../_components/duvidas';
import { EfeitosDaHome } from '../_components/efeitos-da-home';
import { Icone, Rolo, Seta, type NomeDoIcone } from '../_components/icones';
import { NavDaHome } from '../_components/nav-da-home';
import '../home.css';

/**
 * Home pública (`/`). Fica fora de `app/(public)` de propósito: tem navegação e rodapé
 * próprios, e o CSS dela é todo escopado em `.nh` (home.css) para não vazar para o resto
 * do site em navegação client-side.
 *
 * Esta página é Server Component; o que é interativo mora em `_components/` como client.
 */
const INDICE_DOS_NUMEROS = [
  { valor: '8.000+', rotulo: 'pacientes' },
  { valor: '26', rotulo: 'estados' },
  { valor: '24', rotulo: 'anos' },
  { valor: 'ONG', rotulo: 'sem fins lucrativos' },
] as const;

export const metadata: Metadata = {
  // Prévia: a home oficial é app/(public)/page.tsx. Fora do Google para não competir com ela.
  robots: { index: false, follow: false },
  title: { absolute: 'Be4Hope · Cuidar é o maior presente que você pode dar para quem ama' },
  description:
    'Acolhimento, consulta médica e acesso a tratamentos com Medicina Endocanabinoide para quem precisa, com até 80% de desconto ou de graça, conforme a triagem. ONG desde 2002.',
  openGraph: {
    title: 'Be4Hope · Cuidar é o maior presente que você pode dar para quem ama',
    description:
      'Triagem gratuita, consulta 100% on-line e acesso a tratamento com Medicina Endocanabinoide. ONG sem fins lucrativos desde 2002.',
    url: 'https://be4hope.org/nova-home',
    type: 'website',
    locale: 'pt_BR',
  },
};

const RAIZ = 'nh-raiz';

/** Quebra um texto em palavras (para animações palavra a palavra), preservando os espaços. */
function palavras(texto: string, render: (palavra: string, i: number) => ReactNode) {
  let i = 0;
  return texto
    .split(/(\s+)/)
    .map((w, k) =>
      w.trim() ? <Fragment key={k}>{render(w, i++)}</Fragment> : <Fragment key={k}>{w}</Fragment>,
    );
}

const ETAPAS: ReadonlyArray<{ icone: NomeDoIcone; titulo: string; texto: string }> = [
  {
    icone: 'calendario',
    titulo: 'Triagem gratuita',
    texto: 'Escolha o melhor dia e horário. Em poucos minutos, você conversa com gente de verdade.',
  },
  {
    icone: 'estetoscopio',
    titulo: 'Consulta com especialista',
    texto: 'Um(a) médico(a) especializado(a) faz uma avaliação completa do seu caso, on-line.',
  },
  {
    icone: 'documento',
    titulo: 'Receita, quando indicada',
    texto: 'Se houver indicação clínica, você recebe a prescrição de forma rápida e segura.',
  },
  {
    icone: 'escudo',
    titulo: 'Autorização da Anvisa',
    texto: 'Ajudamos você com o pedido de autorização, dentro da RDC 660/22.',
  },
  {
    icone: 'caixa',
    titulo: 'Importação e entrega',
    texto: 'Cuidamos da importação e avisamos cada passo até o produto chegar à sua casa.',
  },
  {
    icone: 'coracao',
    titulo: 'Acompanhamento',
    texto: 'A equipe segue ao seu lado para ajustar o tratamento e acompanhar sua evolução.',
  },
];

const HISTORIAS = [
  {
    citacao:
      '“Eu tinha medo de que fosse complicado ou ilegal. O que mais me marcou foi não ter ninguém me empurrando nada, só me explicando, no meu tempo.”',
    inicial: 'M',
    nome: 'Maria S., 47',
    contexto: 'Campinas · acolhimento',
    foto: '/home/familia-ar-livre.webp',
    posicao: undefined,
  },
  {
    citacao:
      '“A equipe me explicou cada passo com paciência, sem pressa e sem pressão de venda. Pela primeira vez me senti cuidada, não vendida.”',
    inicial: 'R',
    nome: 'Rita L., 39',
    contexto: 'Curitiba · atendimento',
    foto: '/home/historia-rita-5.webp',
    posicao: undefined,
  },
  {
    citacao:
      '“Achei que ia ser burocrático e frio. Foi o contrário: humano do começo ao fim, com gente de verdade me acompanhando.”',
    inicial: 'J',
    nome: 'João P., 52',
    contexto: 'São Paulo · jornada',
    foto: '/home/historia-mae-e-filha.webp',
    posicao: 'center 20%',
  },
] as const;

function Item({ icone, children }: { icone: NomeDoIcone; children: ReactNode }) {
  return (
    <div>
      <Icone nome={icone} /> {children}
    </div>
  );
}

export default function Home() {
  return (
    <div className="nh" id={RAIZ}>
      <div className="grain" aria-hidden="true" />
      <NavDaHome />

      <main id="topo">
        {/* ---------- Hero ---------- */}
        <section className="hero hero-c" aria-label="Apresentação">
          <div className="mesh" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="wrap grid">
            <div>
              <span className="tag glass c-in">
                <i>ONG</i> Fundação Be4Hope · desde 2002
              </span>
              <h1>
                <span className="line">
                  <span>Cuidar é o</span>
                </span>
                <span className="line">
                  <span>
                    <em className="acc">maior presente</em>
                  </span>
                </span>
                <span className="line">
                  <span>que você pode dar</span>
                </span>
                <span className="line">
                  <span>para quem ama.</span>
                </span>
              </h1>
              <p className="lead c-in">
                Acolhimento, consulta médica e acesso a tratamentos com Medicina Endocanabinoide
                para quem precisa, com até 80% de desconto ou de graça, conforme a triagem.
              </p>
              <div className="ctas c-in">
                <a href="#comecar" className="btn mag">
                  <Rolo>Agendar triagem gratuita</Rolo>
                  <Seta />
                </a>
                <a href="#jornada" className="btn ghost mag">
                  <Rolo>Como funciona</Rolo>
                  <Seta />
                </a>
              </div>
            </div>
            <div className="orb-stage" id="stageC">
              <div className="orb-tilt">
                <span className="orb-ring" aria-hidden="true" />
                <div className="orb" />
                {/* Foto recortada fora do .orb: a cabeça passa da borda de cima do círculo (máscara no CSS) */}
                <div className="orb-pop">
                  <Image
                    src="/home/hero-voluntaria-recorte.webp"
                    unoptimized
                    width={900}
                    height={1588}
                    priority
                    sizes="(max-width: 900px) 250px, 330px"
                    alt="Voluntária da Be4Hope de moletom laranja sorrindo"
                  />
                </div>
                <div className="gchip glass g1">
                  <span className="dot">
                    <Icone nome="calendario" />
                  </span>
                  Triagem gratuita
                </div>
                <div className="gchip glass g2">
                  <span className="dot">
                    <Icone nome="estetoscopio" />
                  </span>
                  Consulta 100% on-line
                </div>
                <div className="gchip glass g3">
                  <span className="dot">
                    <Icone nome="cadeado" />
                  </span>
                  Sigilo absoluto
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Números em partículas ---------- */}
        <section className="data" id="numeros" aria-label="A Be4Hope em números">
          <div className="stick">
            <canvas id="dots" aria-hidden="true" />
            <div className="glow" aria-hidden="true" />
            <div className="hud">
              <div className="top">
                <span>
                  A Be4Hope em <b>números</b>
                </span>
              </div>
              <div className="panel intro on">
                <span className="k">Role para ver</span>
                <div className="val">
                  Cada ponto é <em className="acc">uma pessoa.</em>
                </div>
                <p>
                  Desenhamos esta seção com 8.000 pontos, um para cada paciente que já passou pela
                  Be4Hope.
                </p>
              </div>
              <div className="panel">
                <span className="k">Pacientes atendidos</span>
                <div className="val">
                  <span data-to="8000">0</span>
                  <small>+</small>
                </div>
                <h3>vidas acolhidas com cuidado.</h3>
                <p>
                  Pessoas e famílias que encontraram aqui escuta, orientação e acesso a tratamento.
                </p>
              </div>
              <div className="panel">
                <span className="k">Estados atendidos</span>
                <div className="val">
                  <span data-to="26">0</span>
                </div>
                <h3>estados, um só cuidado.</h3>
                <p>Atendimento 100% on-line: a distância não decide quem recebe tratamento.</p>
              </div>
              <div className="panel">
                <span className="k">De 2002 a 2026</span>
                <div className="val">
                  <span data-to="24">0</span>
                  <small>anos</small>
                </div>
                <h3>de histórias reais.</h3>
                <p>
                  Mais de duas décadas acolhendo quem convive com condições neurológicas e doenças
                  crônicas.
                </p>
              </div>
              <div className="panel">
                <span className="k">Organização filantrópica</span>
                <div className="val">ONG</div>
                <h3>sem fins lucrativos.</h3>
                <p>
                  Tudo o que fazemos existe para ampliar o acesso a tratamento de quem mais precisa.
                </p>
              </div>
              {/* Só no computador: índice clicável dos números e o convite no espaço livre. */}
              <div className="data-foot">
                <nav className="data-index" aria-label="Números da Be4Hope">
                  {INDICE_DOS_NUMEROS.map((n, i) => (
                    <button key={n.valor} type="button" data-k={i + 1}>
                      <b>{n.valor}</b>
                      <span>{n.rotulo}</span>
                    </button>
                  ))}
                </nav>
                <a href="#comecar" className="btn data-cta">
                  <Rolo>Agendar triagem gratuita</Rolo>
                  <Seta />
                </a>
              </div>
              <div className="steps-dots" aria-hidden="true">
                <span className="on" />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Manifesto ---------- */}
        <section className="sec manifesto" id="quem-somos">
          <div className="wrap">
            <span className="eyebrow">Quem somos</span>
            <p className="big" id="manifesto">
              {palavras(
                'Há mais de duas décadas, a Be4Hope acolhe famílias e pessoas com condições neurológicas e doenças crônicas. Acreditamos que',
                (w) => (
                  <span className="w">{w}</span>
                ),
              )}{' '}
              {palavras('saúde é um direito de todos,', (w) => (
                <span className="w k">{w}</span>
              ))}{' '}
              {palavras('não importa onde você mora ou quanto ganha.', (w) => (
                <span className="w">{w}</span>
              ))}
            </p>
            <div className="sign">
              <Item icone="escudo">Distribuição legalizada e transparente</Item>
              <Item icone="pessoas">Rede multidisciplinar</Item>
              <Item icone="coracao">Apoio à pesquisa científica</Item>
            </div>
          </div>
          <div className="film" id="film">
            <div className="frame">
              <video
                src="/home/filme-criancas.mp4"
                poster="/home/filme-criancas-poster.webp"
                muted
                autoPlay
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
              />
            </div>
            <div className="cap">
              <h3>
                Cuidado, esperança
                <br />e transformação.
              </h3>
              <p>Somos a Be4Hope</p>
            </div>
          </div>
        </section>

        {/* ---------- Jornada (scroll lateral) ---------- */}
        <section className="journey" id="jornada" aria-label="Como funciona">
          <div className="pin">
            <div className="wrap sec-head">
              <div>
                <span className="eyebrow">Como funciona</span>
                <h2 className="h2" style={{ marginTop: 20 }}>
                  Da triagem até a <em className="acc">sua casa.</em>
                </h2>
              </div>
              <div className="j-intro">
                <p className="j-lead">
                  Seis etapas, <em>sem burocracia.</em>
                </p>
                <p className="j-sub">
                  Uma pessoa da nossa equipe acompanha você do primeiro contato ao tratamento.
                </p>
                <ul>
                  <li>
                    <Icone nome="calendario" />
                    <span>
                      <b>06</b> etapas
                    </span>
                  </li>
                  <li>
                    <Icone nome="estetoscopio" />
                    <span>
                      Consulta <b>on-line</b>
                    </span>
                  </li>
                  <li>
                    <Icone nome="coracao" />
                    <span>
                      Gente de <b>verdade</b>
                    </span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="track" id="track">
              {ETAPAS.map((e, i) => (
                <article key={e.titulo} className="step spot tilt">
                  <span className="bg-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="n">Etapa {String(i + 1).padStart(2, '0')}</span>
                  <span className="ico">
                    <Icone nome={e.icone} />
                  </span>
                  <h3>{e.titulo}</h3>
                  <p>{e.texto}</p>
                </article>
              ))}
              <article className="step final spot tilt">
                <span className="bg-n" aria-hidden="true">
                  ✓
                </span>
                <span className="n" style={{ color: 'var(--sun)' }}>
                  Jornada 100% humanizada
                </span>
                <h3>Com quem entende você.</h3>
                <div>
                  <p>Comece hoje pelo WhatsApp. A triagem é gratuita e sem compromisso.</p>
                  <a href="#comecar" className="btn light" style={{ marginTop: 22 }}>
                    <Rolo>Iniciar jornada</Rolo>
                    <Seta />
                  </a>
                </div>
              </article>
            </div>
            <div className="wrap">
              <div className="progress">
                <button
                  type="button"
                  className="j-arrow prev"
                  id="trackPrev"
                  aria-label="Etapa anterior"
                  aria-controls="track"
                >
                  <Icone nome="setaMarca" />
                  <span>Anterior</span>
                </button>
                <span className="bar">
                  <i id="bar" />
                </span>
                <button
                  type="button"
                  className="j-arrow"
                  id="trackNext"
                  aria-label="Próxima etapa"
                  aria-controls="track"
                >
                  <span>Próxima</span>
                  <Icone nome="setaMarca" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Condições ---------- */}
        <section className="sec conds" id="condicoes">
          <div className="ghost-word" aria-hidden="true">
            ansiedade · insônia · dor crônica · epilepsia · autismo ·{' '}
          </div>
          <div className="wrap layout">
            <div className="left">
              <span className="eyebrow">Para quem é indicado</span>
              <h2 className="h2" style={{ marginTop: 20 }}>
                Para qual condição você busca <em className="acc">tratamento?</em>
              </h2>
              <p>
                A Medicina Endocanabinoide pode ajudar em diversas condições. Marque uma ou mais e
                comece seu acolhimento.
              </p>
              <Image
                className="product"
                src="/home/produto-gotas-recorte-preta.webp"
                unoptimized
                width={2262}
                height={2123}
                sizes="300px"
                alt="Frasco, caixa, seringa dosadora e conta-gotas de produto vendido sob prescrição médica"
              />
            </div>
            <Condicoes />
          </div>
        </section>

        {/* ---------- Por que Be4Hope (cards empilhando) ---------- */}
        <section className="sec why" id="acesso">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <span className="eyebrow">Por que Be4Hope</span>
                <h2 className="h2" style={{ marginTop: 20 }}>
                  Mais que uma ONG. Uma <em className="acc">rede de cuidado.</em>
                </h2>
              </div>
              <p>
                Conectamos pacientes a tratamentos seguros, eficazes e acessíveis, com
                responsabilidade em cada etapa.
              </p>
            </div>
            <div className="stack" id="stack">
              <article className="scard c1 spot">
                <div>
                  <span className="k">Programa de Acesso Solidário</span>
                  <div className="big-num" style={{ marginTop: 14 }}>
                    80%
                  </div>
                  <h3 style={{ marginTop: 6, fontSize: 'clamp(26px,3vw,40px)' }}>
                    de desconto, até. Ou gratuito, por triagem.
                  </h3>
                  <p>
                    Saúde não pode depender da renda. Por isso, quem não tem condições de pagar pode
                    receber o produto sem custo.
                  </p>
                </div>
                <div className="media media-branca">
                  <Image
                    src="/home/produto-gotas.webp"
                    unoptimized
                    width={2168}
                    height={1874}
                    sizes="400px"
                    alt="Frasco, caixa, seringa dosadora e conta-gotas de produto vendido sob prescrição médica"
                  />
                </div>
              </article>
              <article className="scard c2 spot">
                <div>
                  <span className="k">Confiança com rosto</span>
                  <h3>Médicos que não ganham com a venda.</h3>
                  <p>
                    Triagem e prescrição por médicos parceiros habilitados e independentes, sem
                    remuneração por venda de produto. Aqui ninguém empurra tratamento.
                  </p>
                  <div className="list">
                    <Item icone="check">Prescrição só quando clinicamente indicada</Item>
                    <Item icone="check">Tratamentos baseados em evidências científicas</Item>
                  </div>
                </div>
                <div className="media">
                  <Image
                    src="/home/medicas-consulta.webp"
                    fill
                    unoptimized
                    sizes="(max-width: 860px) 100vw, 560px"
                    alt="Duas médicas conversando com uma menina durante a consulta"
                  />
                </div>
              </article>
              <article className="scard c3 spot">
                <div>
                  <span className="k">Segurança em cada etapa</span>
                  <h3>Legal, transparente e sigiloso.</h3>
                  <p>
                    Atuamos dentro da regulamentação da Anvisa (RDC 660/22). Seus dados ficam
                    protegidos e ninguém da sua família ou empresa fica sabendo sem você querer.
                  </p>
                </div>
                <div className="badge-grid">
                  <div>
                    <b>RDC 660</b>
                    <span>Anvisa</span>
                  </div>
                  <div>
                    <b>Sigilo</b>
                    <span>absoluto dos dados</span>
                  </div>
                  <div>
                    <b>100%</b>
                    <span>atendimento on-line</span>
                  </div>
                  <div>
                    <b>Parcerias</b>
                    <span>com fabricantes internacionais</span>
                  </div>
                </div>
              </article>
              <article className="scard c4 spot">
                <div>
                  <span className="k">Acompanhamento contínuo</span>
                  <h3>Você nunca fica sozinho(a).</h3>
                  <p>
                    Médicos, assistentes sociais e especialistas trabalham juntos para encontrar o
                    melhor caminho para cada paciente.
                  </p>
                  <div className="list">
                    <Item icone="check">Sem julgamento, sem pressa</Item>
                    <Item icone="check">Orientações personalizadas</Item>
                    <Item icone="check">Monitoramento da evolução do tratamento</Item>
                  </div>
                </div>
                <div className="media">
                  <Image
                    src="/home/medica-atendimento-casa.webp"
                    fill
                    unoptimized
                    sizes="(max-width: 860px) 100vw, 560px"
                    alt="Médica atendendo uma menina em casa, com a mãe ao lado"
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ---------- Histórias (pinadas) ---------- */}
        <section className="tales" id="historias" aria-label="Histórias reais">
          <h2 className="sr">Histórias reais de pacientes</h2>
          <div className="stick">
            <div className="bg" aria-hidden="true">
              {HISTORIAS.map((h, i) => (
                <Image
                  key={h.nome}
                  className={i === 0 ? 'on' : undefined}
                  src={h.foto}
                  fill
                  sizes="100vw"
                  alt=""
                  style={h.posicao ? ({ objectPosition: h.posicao } as CSSProperties) : undefined}
                />
              ))}
            </div>
            <div className="inner">
              <div className="wrap">
                <div>
                  <span className="eyebrow">Histórias reais</span>
                  <div className="tq">
                    {HISTORIAS.map((h, i) => (
                      <blockquote key={h.nome} className={i === 0 ? 'on' : undefined}>
                        {palavras(h.citacao, (w, k) => (
                          <span className="wd" style={{ '--i': k } as CSSProperties}>
                            {w}
                          </span>
                        ))}
                      </blockquote>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="who-list">
                    {HISTORIAS.map((h, i) => (
                      <button
                        key={h.nome}
                        type="button"
                        className={i === 0 ? 'who on' : 'who'}
                        aria-pressed={i === 0}
                        aria-label={`Ver a história de ${h.nome}`}
                      >
                        <span className="avatar">{h.inicial}</span>
                        <span>
                          <b>{h.nome}</b>
                          <small>{h.contexto}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="rate">
                    <span className="stars" aria-hidden="true">
                      ★★★★★
                    </span>
                    <span>
                      <b style={{ color: 'var(--white)' }}>4,9 de 5</b> · 1.200+ avaliações
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Dúvidas ---------- */}
        <section className="sec faq2" id="duvidas">
          <div className="wrap layout">
            <div>
              <div>
                <span className="eyebrow">Dúvidas frequentes</span>
                <h2 className="h2" style={{ marginTop: 20 }}>
                  Antes de <em className="acc">começar.</em>
                </h2>
              </div>
              <p>
                Escolha uma pergunta. Se a sua não estiver aqui, a nossa equipe responde na triagem.
              </p>
            </div>
            <Duvidas />
          </div>
        </section>

        {/* ---------- CTA final ---------- */}
        <section className="final2" id="comecar">
          <div className="mesh" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="wrap">
            <div>
              <span className="eyebrow" style={{ color: 'var(--sun)' }}>
                No seu tempo, sem compromisso
              </span>
              <h2 style={{ marginTop: 22 }}>
                <em className="acc">Você</em> não precisa enfrentar isso sozinho(a).
              </h2>
              <p>
                A triagem leva poucos minutos e quem atende é gente de verdade. Da primeira conversa
                ao acompanhamento do tratamento, estamos ao seu lado.
              </p>
              <div className="trust">
                <span>
                  <Icone nome="cadeado" /> Sigilo absoluto
                </span>
                <span>
                  <Icone nome="estetoscopio" /> Médicos especialistas
                </span>
                <span>
                  <Icone nome="coracao" /> Atendimento humanizado
                </span>
                <span>
                  <Icone nome="escudo" /> RDC 660/22 Anvisa
                </span>
              </div>
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="big-cta"
              id="bigCta"
            >
              <svg className="ringtxt" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <path id="rp" d="M50,50 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text>
                  <textPath href="#rp">Triagem gratuita · Sem compromisso ·</textPath>
                </text>
              </svg>
              <span>
                Iniciar
                <br />
                acolhimento
                <Icone nome="seta" />
              </span>
            </a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="cols">
            <div>
              <a href="#topo" className="logo">
                <b>be.</b>
                <small>4hope</small>
              </a>
              <p className="about">
                Há mais de duas décadas conectando pessoas ao cuidado com Medicina Endocanabinoide,
                responsabilidade e acolhimento.
              </p>
            </div>
            <div>
              <h4>Navegação</h4>
              <ul>
                <li>
                  <a href="#quem-somos">Quem somos</a>
                </li>
                <li>
                  <Link href="/nova-triagem">Triagem</Link>
                </li>
                <li>
                  <Link href="/nova-historias">Histórias</Link>
                </li>
                <li>
                  <Link href="/novo-ebooks">E-books</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Suporte</h4>
              <ul>
                <li>
                  <Link href="/novo-programa">Programa de Acesso Solidário</Link>
                </li>
                <li>
                  <Link href="/parceiros">Parceiros</Link>
                </li>
                <li>
                  <Link href="/politica-de-privacidade">Política de Privacidade</Link>
                </li>
                <li>
                  <Link href="/termos-de-uso">Termos de Uso</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Contato</h4>
              <ul>
                <li>
                  <a href="mailto:hello@be4hope.org">hello@be4hope.org</a>
                </li>
                <li>
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                    WhatsApp +55 (11) 93204-7360
                  </a>
                </li>
                <li>www.be4hope.org</li>
                <li>São Paulo, SP · Brasil</li>
              </ul>
            </div>
          </div>
          <div className="bar">
            <span>© 2026 Fundação Be4Hope · ONG sem fins lucrativos</span>
            <span>RDC 660/22 ANVISA · Dados seguros e confidenciais</span>
          </div>
        </div>
      </footer>

      <EfeitosDaHome raizId={RAIZ} />
    </div>
  );
}
