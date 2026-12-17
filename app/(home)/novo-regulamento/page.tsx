import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Building2,
  Eye,
  FileCheck,
  FlaskConical,
  Gavel,
  Gift,
  ListChecks,
  Lock,
  RefreshCw,
  Scale,
  Shield,
  Target,
  UserCheck,
  XCircle,
} from 'lucide-react';

/* ── Seções do Regulamento ───────────────────────────── */

interface SecaoOriginal {
  id: string;
  icon: typeof Shield;
  titulo: string;
  conteudo: React.ReactNode;
}

const SECOES: SecaoOriginal[] = [
  {
    id: 'objetivo',
    icon: Target,
    titulo: '1. Objetivo',
    conteudo: (
      <div className="space-y-4">
        <p>
          O Programa de Acesso Solidário tem como finalidade ampliar o acesso de pacientes em
          situação de vulnerabilidade social ou econômica a tratamentos com medicamentos
          disponibilizados pela <strong>Greens</strong>, por meio de uma parceria institucional com
          a <strong>Fundação Be4Hope</strong>.
        </p>
        <p>
          O programa busca promover acesso responsável, ético e transparente, sempre respeitando a
          legislação vigente e as boas práticas de compliance.
        </p>
      </div>
    ),
  },
  {
    id: 'instituicoes',
    icon: Building2,
    titulo: '2. Instituições Participantes',
    conteudo: (
      <div className="space-y-5">
        <div className="bg-muted/40 rounded-xl p-4">
          <p className="text-primary mb-2 text-xs font-semibold tracking-wider uppercase">
            Greens Pharmaceutical
          </p>
          <p className="mb-2 text-sm">Responsável por:</p>
          <ul className="space-y-1.5">
            {[
              'desenvolvimento e fabricação dos medicamentos',
              'controle de qualidade',
              'documentação regulatória',
              'logística e fornecimento dos produtos',
              'suporte técnico e científico',
              'educação continuada para profissionais de saúde',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <FileCheck size={14} className="text-primary mt-1 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-muted/40 rounded-xl p-4">
          <p className="text-primary mb-2 text-xs font-semibold tracking-wider uppercase">
            Fundação Be4Hope
          </p>
          <p className="mb-2 text-sm">Responsável por:</p>
          <ul className="space-y-1.5">
            {[
              'acolhimento dos pacientes',
              'triagem socioeconômica',
              'análise documental',
              'avaliação dos critérios de elegibilidade',
              'acompanhamento social',
              'orientação às famílias',
              'monitoramento da continuidade do tratamento',
              'programas educacionais',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <FileCheck size={14} className="text-primary mt-1 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 'publico-elegivel',
    icon: UserCheck,
    titulo: '3. Público Elegível',
    conteudo: (
      <div className="space-y-4">
        <p>Poderão participar pacientes que preencham cumulativamente os seguintes requisitos:</p>
        <ul className="space-y-2">
          {[
            'possuir prescrição médica válida',
            'possuir indicação clínica compatível',
            'apresentar documentação exigida',
            'comprovar renda conforme critérios do programa',
            'concordar com o regulamento',
            'manter atualização cadastral',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <UserCheck size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-sm">Poderão ser priorizados pacientes com:</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            'Doenças raras',
            'Epilepsia refratária',
            'Transtorno do espectro autista',
            'Paralisia cerebral',
            'Doenças neurodegenerativas',
            'Dor crônica refratária',
            'Pacientes oncológicos',
            'Outras condições aprovadas pela comissão técnica',
          ].map((item) => (
            <div key={item} className="bg-primary/5 rounded-lg px-3 py-2 text-sm">
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'criterios-sociais',
    icon: Scale,
    titulo: '4. Critérios Sociais',
    conteudo: (
      <div className="space-y-4">
        <p>A Fundação realizará análise individual considerando:</p>
        <ul className="space-y-2">
          {[
            'renda familiar',
            'número de dependentes',
            'gastos médicos mensais',
            'custo dos tratamentos',
            'despesas extraordinárias',
            'laudos médicos',
            'histórico clínico',
            'situação de vulnerabilidade',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <Scale size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground text-sm">
          A elegibilidade poderá ser revista periodicamente.
        </p>
      </div>
    ),
  },
  {
    id: 'inscricao',
    icon: FileCheck,
    titulo: '5. Processo de Inscrição',
    conteudo: (
      <div className="space-y-4">
        <p>O paciente deverá apresentar:</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            'Documento de identificação',
            'CPF',
            'Comprovante de residência',
            'Prescrição médica',
            'Relatório clínico',
            'Exames quando necessários',
            'Comprovante de renda',
            'Demais documentos solicitados',
          ].map((item) => (
            <div
              key={item}
              className="bg-muted/40 flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm"
            >
              <FileCheck size={14} className="text-primary mt-0.5 shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'fluxo',
    icon: ListChecks,
    titulo: '6. Fluxo do Programa',
    conteudo: (
      <ol className="space-y-2">
        {[
          'Cadastro',
          'Acolhimento',
          'Triagem',
          'Conferência documental',
          'Avaliação social',
          'Avaliação técnica',
          'Aprovação',
          'Definição do benefício',
          'Orientação ao paciente',
          'Início do tratamento',
          'Acompanhamento periódico',
        ].map((item, i) => (
          <li key={item} className="flex items-center gap-3 text-sm">
            <span className="bg-primary/10 text-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
              {i + 1}
            </span>
            {item}
          </li>
        ))}
      </ol>
    ),
  },
  {
    id: 'beneficios',
    icon: Gift,
    titulo: '7. Benefícios Possíveis',
    conteudo: (
      <div className="space-y-4">
        <p>Conforme disponibilidade do programa, poderão ser concedidos:</p>
        <ul className="space-y-2">
          {[
            'acesso subsidiado aos medicamentos',
            'apoio técnico',
            'orientação farmacêutica',
            'acompanhamento educacional',
            'materiais informativos',
            'suporte ao uso correto da medicação',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <Gift size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground text-sm">
          O percentual de subsídio será definido conforme os critérios internos do programa e poderá
          variar de acordo com cada caso.
        </p>
      </div>
    ),
  },
  {
    id: 'responsabilidades-paciente',
    icon: UserCheck,
    titulo: '8. Responsabilidades do Paciente',
    conteudo: (
      <div className="space-y-4">
        <p>O participante compromete-se a:</p>
        <ul className="space-y-2">
          {[
            'utilizar o medicamento conforme prescrição médica',
            'manter os dados cadastrais atualizados',
            'comunicar alterações de renda',
            'comparecer às avaliações solicitadas',
            'enviar documentos quando necessário',
            'utilizar os produtos exclusivamente para tratamento próprio',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <UserCheck size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'responsabilidades-fundacao',
    icon: Shield,
    titulo: '9. Responsabilidades da Fundação',
    conteudo: (
      <div className="space-y-4">
        <p>Compete à Fundação:</p>
        <ul className="space-y-2">
          {[
            'garantir tratamento igualitário',
            'manter confidencialidade',
            'preservar dados pessoais',
            'realizar acolhimento humanizado',
            'aplicar critérios técnicos',
            'promover educação em saúde',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <Shield size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'responsabilidades-greens',
    icon: FlaskConical,
    titulo: '10. Responsabilidades da Greens',
    conteudo: (
      <div className="space-y-4">
        <p>Compete à Greens:</p>
        <ul className="space-y-2">
          {[
            'garantir qualidade dos medicamentos',
            'manter rastreabilidade dos produtos',
            'fornecer suporte técnico',
            'disponibilizar materiais científicos',
            'cumprir todas as exigências regulatórias aplicáveis',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <FlaskConical size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'transparencia',
    icon: Eye,
    titulo: '11. Transparência',
    conteudo: (
      <div className="space-y-4">
        <p>O programa será conduzido com base em:</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            'Ética',
            'Transparência',
            'Impessoalidade',
            'Responsabilidade social',
            'Rastreabilidade',
            'Compliance',
            'Respeito à legislação vigente',
          ].map((item) => (
            <div key={item} className="bg-primary/5 rounded-lg px-3 py-2 text-sm">
              {item}
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-900/10">
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">
            Nenhum paciente terá benefício garantido automaticamente.
          </p>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
            Toda concessão dependerá da análise de elegibilidade.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'revisao',
    icon: RefreshCw,
    titulo: '12. Revisão Periódica',
    conteudo: (
      <div className="space-y-4">
        <p>A permanência no programa poderá ser revista periodicamente mediante:</p>
        <ul className="space-y-2">
          {[
            'atualização da documentação',
            'confirmação dos critérios sociais',
            'manutenção da indicação médica',
            'disponibilidade orçamentária do programa',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <RefreshCw size={14} className="text-primary mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'encerramento',
    icon: XCircle,
    titulo: '13. Encerramento da Participação',
    conteudo: (
      <div className="space-y-4">
        <p>O benefício poderá ser encerrado nas seguintes hipóteses:</p>
        <ul className="space-y-2">
          {[
            'solicitação do próprio paciente',
            'perda dos critérios de elegibilidade',
            'utilização inadequada do programa',
            'informações falsas',
            'descumprimento do regulamento',
            'encerramento do tratamento médico',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <XCircle size={14} className="text-destructive mt-1 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    id: 'protecao-dados',
    icon: Lock,
    titulo: '14. Proteção de Dados',
    conteudo: (
      <div className="space-y-4">
        <p>
          Todos os dados pessoais e documentos serão tratados conforme a legislação aplicável de
          proteção de dados, sendo utilizados exclusivamente para a operacionalização do Programa de
          Acesso Solidário.
        </p>
        <div className="bg-muted/40 rounded-xl p-4">
          <p className="text-sm">
            Saiba mais em nossa{' '}
            <Link
              href="/nova-privacidade"
              className="text-primary font-medium underline underline-offset-4 hover:no-underline"
            >
              Política de Privacidade
            </Link>
            .
          </p>
        </div>
      </div>
    ),
  },
  {
    id: 'disposicoes-finais',
    icon: Gavel,
    titulo: '15. Disposições Finais',
    conteudo: (
      <div className="space-y-4">
        <p>
          O Programa de Acesso Solidário possui finalidade exclusivamente assistencial e social.
        </p>
        <p>A participação não gera direito adquirido à manutenção permanente do benefício.</p>
        <p>
          A aprovação estará sempre condicionada à análise técnica, social, documental e à
          disponibilidade de recursos do programa.
        </p>
        <div className="bg-primary/5 rounded-xl p-4">
          <p className="text-sm">
            A parceria entre a <strong className="text-foreground">Greens Pharmaceutical</strong> e
            a <strong className="text-foreground">Fundação Be4Hope</strong> tem como propósito
            ampliar o acesso responsável à medicina endocanabinoide, promovendo acolhimento,
            educação e suporte às famílias, sempre em conformidade com a legislação vigente e com
            elevados padrões de ética, transparência e responsabilidade social.
          </p>
        </div>
      </div>
    ),
  },
];

/* ── Componente ─────────────────────────────────────── */

import '../_novas/novas.css';
import '../_novas/pagina-de-texto.css';
import { PaginaDeTexto } from '../_novas/pagina-de-texto';

export const metadata: Metadata = {
  title: 'Regulamento do Programa de Acesso Solidário',
  description:
    'Regulamento geral do Programa de Acesso Solidário da Greens Pharmaceutical e da Fundação Be4Hope.',
  robots: { index: false, follow: false },
};

/** Prévia no visual novo. Mesmo texto da página oficial (app/(public)/programa-acesso-solidario), que segue no ar. */
export default function Page() {
  return (
    <PaginaDeTexto
      selo="Greens Pharmaceutical · Fundação Be4Hope"
      titulo="Programa de"
      destaque="Acesso Solidário."
      intro="Uma parceria institucional entre a Greens Pharmaceutical e a Fundação Be4Hope para ampliar o acesso de pacientes em situação de vulnerabilidade social ou econômica a tratamentos com medicina endocanabinoide, com acesso responsável, ético e transparente."
      nota={
        <>
          <strong>Regulamento Geral do Programa</strong>: leia atentamente antes de solicitar
          participação. <Link href="/novo-programa">Ver o resumo do programa →</Link>
        </>
      }
      secoes={SECOES}
      chamada={{
        titulo: 'Quer participar do programa?',
        texto:
          'O primeiro passo é a triagem gratuita. Nela avaliamos o seu caso e explicamos se o programa pode ajudar.',
        contato: (
          <>
            <span>tech@be4hope.org</span>
          </>
        ),
        botao: { href: '/nova-triagem', rotulo: 'Iniciar triagem gratuita' },
      }}
    />
  );
}
