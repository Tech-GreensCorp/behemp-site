import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpRight,
  Brain,
  FlaskConical,
  Globe,
  HeartHandshake,
  HeartPulse,
  ShieldCheck,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import '../_novas/novas.css';
import './parceiros.css';
import { Seta } from '../_novas/icones';
import { Rodape, Topo } from '../_novas/topo';

export const metadata: Metadata = {
  title: 'Parceiros',
  description:
    'Conheça os parceiros estratégicos da Be4Hope: Greens Pharmaceutical e Cannect. Juntos na missão de democratizar a Medicina Endocanabinoide no Brasil.',
  robots: { index: false, follow: false },
};

/** Mesmo conteúdo da página oficial (app/(public)/parceiros), que segue no ar. */
const PARCEIROS = [
  {
    id: 'greens',
    nome: 'Greens Pharmaceutical',
    lema: 'Não somos intermediários. Somos estrutura.',
    texto: (
      <>
        Indústria internacional dedicada ao{' '}
        <strong>desenvolvimento e entrega de terapias de alta complexidade</strong> com excelência
        técnica, governança estruturada e visão de longo prazo. Atuam na interseção entre ciência,
        regulação e sustentabilidade, assegurando que a inovação terapêutica chegue ao país com{' '}
        <strong>responsabilidade institucional</strong>, consistência técnica e estabilidade
        operacional.
      </>
    ),
    selo: 'Swiss GMP · Regulatório Global',
    site: 'https://greens-corp.com/#about-us',
    dominio: 'greens-corp.com',
    botao: 'Saiba mais sobre a Greens',
    cor: 'var(--orange)',
    itens: [
      {
        icon: FlaskConical,
        titulo: 'Certificação Swiss GMP',
        texto:
          'Protocolos internacionais de fabricação com certificação Swiss GMP, padrão de excelência global na indústria farmacêutica.',
      },
      {
        icon: ShieldCheck,
        titulo: 'Integração regulatória',
        texto:
          'Rigorosa conformidade e integração regulatória permanente, garantindo operação dentro dos mais altos padrões legais.',
      },
      {
        icon: Sprout,
        titulo: 'Cadeia produtiva rastreada',
        texto:
          'Da cadeia produtiva ao acompanhamento pós-disponibilização, cada etapa é conduzida sob critérios rigorosos de conformidade.',
      },
      {
        icon: HeartHandshake,
        titulo: 'Governança científica',
        texto:
          'Maturidade científica e governança de longo prazo, baseada em evidência científica e planejamento multinacional.',
      },
    ],
  },
  {
    id: 'cannect',
    nome: 'Cannect',
    lema: 'Democratizando o acesso à Medicina Endocanabinoide.',
    texto: (
      <>
        Ecossistema digital brasileiro que{' '}
        <strong>conecta pacientes, médicos prescritores e fornecedores farmacêuticos</strong>,
        simplificando a jornada do paciente desde a consulta até o acesso ao produto final. Como uma{' '}
        <strong>healthtech</strong> especializada em Medicina Endocanabinoide, a Cannect organiza a
        demanda e garante que os pacientes recebam orientação profissional e acesso a produtos
        seguros dentro do marco regulatório brasileiro.
      </>
    ),
    selo: 'Healthtech · Medicina Endocanabinoide',
    site: 'https://www.cannect.life',
    dominio: 'cannect.life',
    botao: 'Saiba mais sobre a Cannect',
    cor: 'var(--moss)',
    itens: [
      {
        icon: Globe,
        titulo: 'Ecossistema digital integrado',
        texto:
          'Plataforma que conecta pacientes, médicos prescritores e fornecedores farmacêuticos, simplificando toda a jornada de acesso ao tratamento.',
      },
      {
        icon: HeartPulse,
        titulo: 'Cannect Cuida',
        texto:
          'Suporte contínuo ao paciente com orientações de especialistas, monitoramento do tratamento e acompanhamento clínico integrado.',
      },
      {
        icon: Stethoscope,
        titulo: 'Telemedicina especializada',
        texto:
          'Agendamento de consultas com médicos habilitados a prescrever Medicina Endocanabinoide, com atendimento à distância e segurança jurídica.',
      },
      {
        icon: Brain,
        titulo: 'Tecnologia e inteligência',
        texto:
          'Ferramentas baseadas em IA e dados científicos para apoiar médicos e pacientes na tomada de decisão sobre os melhores tratamentos.',
      },
    ],
  },
];

export default function Page() {
  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo />
        <main className="largura conteudo">
          <header className="pc-cabeca">
            <span className="selo">Ecossistema · Rede de apoio Be4Hope</span>
            <h1>
              Nossos <em>parceiros.</em>
            </h1>
            <p>
              A Be4Hope é uma <strong>rede de apoio</strong> formada por empresas e instituições que
              promovem um modelo de saúde mais humano, acessível e centrado no paciente, usando a
              Medicina Endocanabinoide como terapia, sempre com base científica e responsabilidade.
            </p>
          </header>

          {PARCEIROS.map((p) => (
            <section key={p.id} className="pc-parceiro" style={{ ['--cor' as string]: p.cor }}>
              <div className="pc-info">
                <span className="etiqueta">Parceiro estratégico</span>
                <h2>{p.nome}</h2>
                <p className="pc-lema">{p.lema}</p>
                <p className="pc-texto">{p.texto}</p>
                <div className="pc-itens">
                  {p.itens.map((i) => (
                    <div key={i.titulo}>
                      <i.icon size={18} />
                      <b>{i.titulo}</b>
                      <span>{i.texto}</span>
                    </div>
                  ))}
                </div>
                <a className="botao" href={p.site} target="_blank" rel="noopener noreferrer">
                  {p.botao} <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="pc-cartao">
                <span className="pc-marca">{p.nome}</span>
                <span className="pc-selo">
                  <ShieldCheck size={14} />
                  {p.selo}
                </span>
                <a href={p.site} target="_blank" rel="noopener noreferrer">
                  {p.dominio} ↗
                </a>
              </div>
            </section>
          ))}

          <section className="pc-chamada">
            <div>
              <h2>
                Quer ser <em>parceiro?</em>
              </h2>
              <p>
                Junte-se ao ecossistema Be4Hope e contribua para democratizar o acesso à Medicina
                Endocanabinoide no Brasil.
              </p>
            </div>
            <Link className="botao claro grande" href="/novo-contato">
              Entre em contato <Seta />
            </Link>
          </section>
        </main>
        <Rodape />
      </div>
    </div>
  );
}
