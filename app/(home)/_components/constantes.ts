/** Mesmo link de WhatsApp da home anterior (app/(public)/page.tsx, até o PR #188). */
export const WHATSAPP_URL =
  'https://wa.me/5511932047360?text=' +
  encodeURIComponent('Olá! Vim pelo site da Be4Hope e gostaria de iniciar meu acolhimento.');

export const LINKS_DA_NAV = [
  { href: '#quem-somos', rotulo: 'Quem somos' },
  { href: '/nova-triagem', rotulo: 'Triagem' },
  { href: '/nova-historias', rotulo: 'Histórias' },
  { href: '/novo-ebooks', rotulo: 'Ebooks' },
  { href: '/novo-programa', rotulo: 'Programas de Acesso' },
  { href: '/novo-contato', rotulo: 'Contato' },
] as const;

export const CONDICOES = [
  'Ansiedade',
  'Insônia',
  'Dor crônica',
  'Dor neuropática',
  'Epilepsia',
  'Autismo',
  'Fibromialgia',
  'Parkinson',
  'Alzheimer',
  'Depressão',
  'Enxaqueca',
  'TDAH',
  'Tabagismo',
  'Anorexia',
  'Obesidade',
  'Diabetes',
  'Crohn',
  'Intestino irritável',
  'Outra condição',
] as const;

export const PERGUNTAS: ReadonlyArray<readonly [string, string]> = [
  [
    'É legal usar Medicina Endocanabinoide no Brasil?',
    'Sim. Com prescrição médica e autorização da Anvisa, o paciente pode importar o produto para uso próprio, conforme a RDC 660/22. A Be4Hope orienta e acompanha você em cada etapa.',
  ],
  [
    'Preciso de laudo ou diagnóstico pronto?',
    'Não precisa ter tudo pronto. Na triagem entendemos o seu caso e, se você já tiver exames ou laudos, eles ajudam o médico na consulta.',
  ],
  [
    'Quanto custa o processo?',
    'A triagem é gratuita. Pelo Programa de Acesso Solidário, os produtos podem ter até 80% de desconto e, conforme a triagem, podem ser disponibilizados gratuitamente.',
  ],
  [
    'E se o médico não indicar?',
    'Tudo bem. A prescrição só acontece quando há indicação clínica. Nossos médicos parceiros são independentes e não recebem nada por venda de produto.',
  ],
  [
    'Nunca usei antes. É seguro?',
    'O tratamento é sempre conduzido por médico especialista, com dose e evolução acompanhadas de perto pela nossa equipe.',
  ],
  [
    'Minha família ou empresa fica sabendo?',
    'Não. Seus dados são tratados com sigilo absoluto e só são compartilhados com quem participa do seu atendimento.',
  ],
  [
    'Quanto tempo até chegar em casa?',
    'O prazo depende da autorização da Anvisa e da importação. Avisamos você a cada etapa, do pedido até a entrega.',
  ],
  [
    'Vocês me acompanham depois?',
    'Sim. O acompanhamento continua depois da entrega, para ajustar o tratamento e acompanhar a sua evolução.',
  ],
];
