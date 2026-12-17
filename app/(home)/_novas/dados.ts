/**
 * Conteúdo das páginas novas (Histórias, Ebooks). Histórias e ebooks são os mesmos do site atual
 * (app/(public)/historias e app/(public)/ebooks).
 * 🔴 As histórias ainda são o exemplo do site atual (STORIES_MOCK): confirmar antes de ir ao ar.
 */

export type Historia = {
  id: string;
  nome: string;
  primeiroNome: string;
  idade: number;
  condicao: string;
  categoria: 'dor' | 'autismo' | 'mental' | 'oncologia';
  categoriaNome: string;
  curta: string;
  relatoPor?: string;
  destaque: string;
  depoimento: string;
  antes: string;
  acolhimento: string;
  hoje: string;
  tempo: string;
};

export type Ebook = {
  id: string;
  /** Mesmo id do ebook no site atual: é o que vai para Leads de ebooks no painel. */
  leadId: string;
  titulo: string;
  resumo: string;
  categoria: string;
  selo: string;
  paginas: number;
  tamanho: string;
  arquivo: string;
  cor: string;
};

export const HISTORIAS: Historia[] = [
  {
    id: 'helena',
    nome: 'Helena C.',
    primeiroNome: 'Helena',
    idade: 64,
    condicao: 'Fibromialgia e insônia refratária',
    categoria: 'dor',
    categoriaNome: 'Dor crônica',
    curta: 'Fibromialgia',
    destaque: 'voltei a dormir a noite inteira e a caminhar no parque sem dor.',
    depoimento:
      'Eu vivia à base de analgésicos fortes que agrediam meu estômago e não resolviam a dor. Com o acompanhamento da Be4Hope, voltei a dormir a noite inteira e a caminhar no parque sem dor.',
    antes:
      'Helena sofria há mais de 10 anos com dores generalizadas e fadiga crônica. As noites eram em claro, o que piorava o cansaço do dia seguinte, e os remédios mais pesados causavam gastrite.',
    acolhimento:
      'Fez a triagem gratuita, foi acolhida pela equipe e encaminhada a um médico de dor habilitado. Recebeu prescrição personalizada de óleo de CBD e apoio para a autorização da Anvisa.',
    hoje: 'Em 3 semanas de uso orientado, relatou melhora de mais de 80% nas crises de dor. O sono se regularizou e ela deixou os analgésicos tradicionais.',
    tempo: '1 ano de tratamento',
  },
  {
    id: 'julio',
    nome: 'Júlio S.',
    primeiroNome: 'Júlio',
    idade: 9,
    condicao: 'Autismo nível 2 e TDAH',
    categoria: 'autismo',
    categoriaNome: 'Autismo & TDAH',
    curta: 'Autismo e TDAH',
    relatoPor: 'relato da mãe, Sandra',
    destaque: 'trouxe a calma que ele precisava para focar na escola.',
    depoimento:
      'O Júlio tinha crises frequentes de choro e autoagressão por não conseguir expressar suas frustrações. O tratamento trouxe a calma que ele precisava para focar na escola e se desenvolver.',
    antes:
      'Júlio vivia com ansiedade alta e hipersensibilidade sensorial, com crises intensas que afetavam a casa e a escola. Era difícil manter o foco nas sessões de terapia.',
    acolhimento:
      'Com um neurologista infantil parceiro, a família iniciou um protocolo com fitocanabinoides. A Be4Hope ajudou na documentação e acompanhou a dosagem depois da consulta.',
    hoje: 'Com a dose estável, as crises de choro caíram muito. Júlio passou a se comunicar melhor, a dormir a noite toda e a render mais nas terapias.',
    tempo: '8 meses de tratamento',
  },
  {
    id: 'roberto',
    nome: 'Roberto A.',
    primeiroNome: 'Roberto',
    idade: 47,
    condicao: 'Dor neuropática (hérnia de disco)',
    categoria: 'dor',
    categoriaNome: 'Dor crônica',
    curta: 'Dor crônica',
    destaque: 'me devolveu a capacidade de trabalhar e a alegria de viver.',
    depoimento:
      'A dor na perna era constante, como choques elétricos. O tratamento equilibrado me devolveu a capacidade de trabalhar e a alegria de viver.',
    antes:
      'Com duas hérnias de disco lombares, sentia dor constante irradiada para as pernas. Passou por bloqueios e cirurgias, mas a dor neuropática continuava limitando o trabalho.',
    acolhimento:
      'Fez a triagem na Be4Hope e foi encaminhado a um especialista parceiro, que prescreveu uma formulação com proporções controladas de CBD e THC.',
    hoje: 'Reduziu em mais de 70% o uso de analgésicos opioides, voltou ao trabalho no escritório e retomou os exercícios de fortalecimento.',
    tempo: '18 meses de tratamento',
  },
  {
    id: 'mariana',
    nome: 'Mariana A.',
    primeiroNome: 'Mariana',
    idade: 32,
    condicao: 'Ansiedade generalizada e pânico',
    categoria: 'mental',
    categoriaNome: 'Saúde mental',
    curta: 'Ansiedade e pânico',
    destaque: 'regulou meu sistema nervoso sem os efeitos colaterais dos tarjas-pretas.',
    depoimento:
      'Eu não conseguia sair de casa com medo de crises de pânico. A Medicina Endocanabinoide regulou meu sistema nervoso de forma equilibrada e sem os efeitos colaterais dos tarjas-pretas.',
    antes:
      'Com ansiedade generalizada, enfrentava insônia, taquicardia diária e crises de pânico que começaram a isolá-la. Os ansiolíticos causavam cansaço extremo durante o dia.',
    acolhimento:
      'Pelo acolhimento Be4Hope, foi direcionada a uma psiquiatra integrativa. Juntas, montaram um tratamento diário com CBD de amplo espectro.',
    hoje: 'Com a dose ajustada, sente calma contínua sem sonolência. As crises de pânico sumiram e ela retirou a medicação controlada com supervisão médica.',
    tempo: '6 meses de tratamento',
  },
  {
    id: 'beatriz',
    nome: 'Beatriz V.',
    primeiroNome: 'Beatriz',
    idade: 58,
    condicao: 'Suporte oncológico (câncer de mama)',
    categoria: 'oncologia',
    categoriaNome: 'Oncologia',
    curta: 'Suporte oncológico',
    destaque: 'foi essencial para eu conseguir me alimentar bem e manter minhas forças.',
    depoimento:
      'A quimioterapia tirava todo o meu apetite e causava enjoos fortes. O suporte foi essencial para eu conseguir me alimentar bem e manter minhas forças.',
    antes:
      'No início da quimioterapia, tinha náuseas fortes que os remédios comuns não controlavam. A perda de peso colocava em risco a continuidade do tratamento.',
    acolhimento:
      'A Be4Hope a conectou a um oncologista integrativo, que receitou um óleo com proporções balanceadas de CBD e THC para os efeitos colaterais.',
    hoje: 'A náusea quase desapareceu. Beatriz recuperou o apetite, ganhou peso e completou todas as sessões de quimioterapia com mais energia.',
    tempo: '5 meses de tratamento',
  },
  {
    id: 'lucas',
    nome: 'Lucas M.',
    primeiroNome: 'Lucas',
    idade: 23,
    condicao: 'TDAH e ansiedade acadêmica',
    categoria: 'autismo',
    categoriaNome: 'Autismo & TDAH',
    curta: 'TDAH',
    destaque: 'me ajudou a desacelerar os pensamentos ansiosos e ter foco.',
    depoimento:
      'Eu não conseguia me concentrar por mais de 10 minutos seguidos nos estudos. O tratamento me ajudou a desacelerar os pensamentos ansiosos e ter foco.',
    antes:
      'Com TDAH desde a infância, tinha mente acelerada e ansiedade nas provas da faculdade. Os estimulantes convencionais causavam taquicardia e irritação.',
    acolhimento:
      'A Be4Hope o conectou a um neurologista, que indicou óleo de CBD isolado associado a outros canabinoides para foco e ansiedade.',
    hoje: 'Passou a estudar com foco mais calmo e prolongado, sem efeito rebote. O sono melhorou e o estresse das provas diminuiu.',
    tempo: '1 ano de tratamento',
  },
];

export const CATEGORIAS_HISTORIAS = [
  {
    id: 'todas',
    nome: 'Todas',
  },
  {
    id: 'autismo',
    nome: 'Autismo & TDAH',
  },
  {
    id: 'dor',
    nome: 'Dor crônica',
  },
  {
    id: 'mental',
    nome: 'Saúde mental',
  },
  {
    id: 'oncologia',
    nome: 'Oncologia',
  },
] as const;

export const EBOOKS: Ebook[] = [
  {
    id: 'guia',
    titulo: 'Guia de Medicina Endocanabinoide',
    resumo:
      'Um guia prático sobre a história, a ciência e os tratamentos com canabinoides no Brasil.',
    categoria: 'cannabis',
    selo: 'Guia prático',
    paginas: 33,
    tamanho: '0,5 MB',
    arquivo: 'ebook_cannabis_medicinal.pdf',
    cor: 'linear-gradient(150deg, #2d4f3c 0%, #3d6e53 100%)',
    leadId: '1',
  },
  {
    id: 'autismo',
    titulo: 'Autismo e Medicina Endocanabinoide',
    resumo:
      'Como os canabinoides podem auxiliar no manejo de sintomas, comportamento e qualidade de vida no TEA.',
    categoria: 'neurologia',
    selo: 'Autismo · TEA',
    paginas: 78,
    tamanho: '23 MB',
    arquivo: 'EBOOK BE AUTISMO.pdf',
    cor: 'linear-gradient(150deg, #ea5429 0%, #f08a5d 100%)',
    leadId: '2',
  },
  {
    id: 'epilepsia',
    titulo: 'Epilepsia e Medicina Endocanabinoide',
    resumo:
      'O papel do CBD e outros fitocanabinoides no controle de crises refratárias e na qualidade de vida.',
    categoria: 'neurologia',
    selo: 'Epilepsia',
    paginas: 78,
    tamanho: '20 MB',
    arquivo: 'EBOOK BE EPILEPSIA.pdf',
    cor: 'linear-gradient(150deg, #1a1612 0%, #3d3833 100%)',
    leadId: '3',
  },
];

/** O que cada ebook ensina (Ebooks C, a estante). */
export const ITENS_DO_EBOOK: Record<string, string[]> = {
  guia: [
    'História da Medicina Endocanabinoide',
    'Como funciona o sistema endocanabinoide',
    'Regras da Anvisa e como importar',
  ],
  autismo: [
    'Sintomas que podem melhorar no TEA',
    'Como é o acompanhamento da dose',
    'Perguntas comuns das famílias',
  ],
  epilepsia: [
    'CBD em crises refratárias',
    'O que dizem os estudos',
    'Cuidados e acompanhamento médico',
  ],
};

export const WHATSAPP_NUMERO = '5511932047360';

export function linkWhatsApp(
  texto = 'Olá! Vim pelo site da Be4Hope e gostaria de iniciar meu acolhimento.',
) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

export function urlEbook(arquivo: string) {
  return `/ebooks/${encodeURIComponent(arquivo)}`;
}

export function mascaraTelefone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function semAcento(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
