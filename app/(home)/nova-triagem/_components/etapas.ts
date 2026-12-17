/**
 * Perguntas da NOVA triagem (`/nova-triagem`).
 *
 * São exatamente os mesmos campos (mesmos `id`s) da triagem oficial
 * (`components/shared/triagem-form.tsx`), para a equipe receber os dados no mesmo formato.
 * A única diferença é que a primeira etapa foi dividida em duas ("Quem é o paciente" e
 * "Como falamos com você"), para cada tela ter menos campos.
 */

export type TipoCampo =
  | 'input'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox-group'
  | 'file'
  | 'currency';

export interface Campo {
  id: string;
  label: string;
  tipo: TipoCampo;
  placeholder?: string;
  obrigatorio?: boolean;
  opcoes?: string[];
  halfWidth?: boolean;
  condicional?: { campo: string; valor: string };
}

export interface Etapa {
  id: 'paciente' | 'contato' | 'clinico' | 'familia' | 'financeiro' | 'trabalho' | 'moradia';
  titulo: string;
  descricao: string;
  /** Tempo aproximado para preencher, usado no "faltam cerca de X minutos". */
  minutos: number;
  campos: Campo[];
}

export const ETAPAS: Etapa[] = [
  /* ── 1. Dados pessoais ── */
  {
    id: 'paciente',
    titulo: 'Quem é o paciente',
    descricao: 'Dados de identificação de quem vai receber o cuidado',
    minutos: 1,
    campos: [
      {
        id: 'nome_paciente',
        label: 'Nome completo do Paciente',
        tipo: 'input',
        placeholder: 'Nome completo',
        obrigatorio: true,
      },
      {
        id: 'cpf',
        label: 'CPF',
        tipo: 'input',
        placeholder: '000.000.000-00',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'data_nascimento',
        label: 'Data de nascimento',
        tipo: 'input',
        placeholder: 'DD/MM/AAAA',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'peso',
        label: 'Peso do Paciente (kg)',
        tipo: 'input',
        placeholder: 'Ex: 70',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'altura',
        label: 'Altura do Paciente (cm)',
        tipo: 'input',
        placeholder: 'Ex: 172',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'nome_responsavel',
        label: 'Nome Completo do Responsável',
        tipo: 'input',
        placeholder: 'Se diferente do paciente',
        obrigatorio: false,
        halfWidth: true,
      },
      {
        id: 'cpf_responsavel',
        label: 'CPF do Responsável',
        tipo: 'input',
        placeholder: '000.000.000-00',
        obrigatorio: false,
        halfWidth: true,
      },
    ],
  },

  /* ── 2. Contato e endereço ── */
  {
    id: 'contato',
    titulo: 'Como falamos com você',
    descricao: 'Contato e endereço',
    minutos: 1,
    campos: [
      {
        id: 'email',
        label: 'E-mail',
        tipo: 'input',
        placeholder: 'seu@email.com',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'telefone',
        label: 'Telefone / WhatsApp',
        tipo: 'input',
        placeholder: '(11) 98123-4567',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'cep',
        label: 'CEP',
        tipo: 'input',
        placeholder: '00000-000',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'estado',
        label: 'Estado',
        tipo: 'select',
        obrigatorio: true,
        halfWidth: true,
        opcoes: [
          'AC',
          'AL',
          'AP',
          'AM',
          'BA',
          'CE',
          'DF',
          'ES',
          'GO',
          'MA',
          'MT',
          'MS',
          'MG',
          'PA',
          'PB',
          'PR',
          'PE',
          'PI',
          'RJ',
          'RN',
          'RS',
          'RO',
          'RR',
          'SC',
          'SP',
          'SE',
          'TO',
        ],
      },
      {
        id: 'endereco',
        label: 'Endereço completo',
        tipo: 'input',
        placeholder: 'Rua, número, complemento, bairro, cidade',
        obrigatorio: true,
      },
      {
        id: 'como_chegou',
        label: 'Como chegou até nós?',
        tipo: 'radio',
        obrigatorio: true,
        opcoes: [
          'Redes Sociais - Behemp',
          'Redes Sociais - Greens',
          'Site Be4Hope',
          'Site Greens',
          'Indicação de quem já toma',
          'Influencer',
          'Indicação Médica',
        ],
      },
    ],
  },

  /* ── 3. Informações clínicas ── */
  {
    id: 'clinico',
    titulo: 'Informações clínicas',
    descricao: 'Saúde e tratamento',
    minutos: 2,
    campos: [
      {
        id: 'diagnostico_principal',
        label: 'Diagnóstico principal',
        tipo: 'input',
        placeholder: 'Ex: Epilepsia refratária, Ansiedade, Dor crônica...',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'nivel_tratamento',
        label: 'Tratamento',
        tipo: 'radio',
        obrigatorio: true,
        halfWidth: true,
        opcoes: ['Alto', 'Médio', 'Baixo'],
      },
      {
        id: 'historico_tratamentos',
        label: 'Histórico de tratamentos anteriores',
        tipo: 'textarea',
        placeholder: 'Descreva terapias, internações, procedimentos realizados anteriormente...',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'medicamentos_atuais',
        label: 'Medicamentos atuais',
        tipo: 'textarea',
        placeholder: 'Liste os medicamentos que está tomando atualmente, com doses se possível...',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'relatorio_medico',
        label: 'Relatório médico ou prescrição',
        tipo: 'file',
        obrigatorio: false,
      },
    ],
  },

  /* ── 4. Composição familiar ── */
  {
    id: 'familia',
    titulo: 'Composição familiar',
    descricao: 'Quem mora com o paciente',
    minutos: 1,
    campos: [
      {
        id: 'total_residencia',
        label: 'Número total de pessoas na residência',
        tipo: 'input',
        placeholder: 'Ex: 4',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'num_criancas',
        label: 'Número de crianças (0–17 anos)',
        tipo: 'input',
        placeholder: 'Ex: 2',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'num_idosos',
        label: 'Número de idosos (60+ anos)',
        tipo: 'input',
        placeholder: 'Ex: 1',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'num_deficiencia',
        label: 'Número de pessoas com deficiência',
        tipo: 'input',
        placeholder: 'Ex: 0',
        obrigatorio: true,
        halfWidth: true,
      },
      {
        id: 'responsavel_financeiro',
        label: 'Você é o principal responsável financeiro?',
        tipo: 'radio',
        obrigatorio: true,
        opcoes: ['Sim', 'Não'],
      },
      {
        id: 'responsavel_financeiro_quem',
        label: 'Se não, quem seria?',
        tipo: 'input',
        placeholder: 'Nome e parentesco',
        obrigatorio: false,
        condicional: { campo: 'responsavel_financeiro', valor: 'Não' },
      },
    ],
  },

  /* ── 5. Situação financeira ── */
  {
    id: 'financeiro',
    titulo: 'Situação financeira',
    descricao: 'Renda da família e benefícios',
    minutos: 1,
    campos: [
      {
        id: 'renda_total',
        label: 'Renda total mensal da família',
        tipo: 'currency',
        placeholder: 'R$ 0,00',
        obrigatorio: true,
      },
      {
        id: 'fontes_renda',
        label: 'Principais fontes de renda familiar',
        tipo: 'checkbox-group',
        obrigatorio: true,
        opcoes: [
          'Empregado CLT',
          'Trabalho Informal',
          'Aposentadoria / Pensão',
          'Benefícios sociais (Bolsa Família, BPC, etc.)',
          'Trabalho autônomo',
          'Renda de aluguel',
          'Ajuda de familiares',
        ],
      },
      {
        id: 'programas_sociais',
        label: 'Participa de programas sociais?',
        tipo: 'checkbox-group',
        obrigatorio: true,
        opcoes: [
          'Família inscrita no CadÚnico',
          'Bolsa Família / Auxílio Brasil',
          'BPC / LOAS',
          'Tarifa social de energia',
          'Outros benefícios sociais',
          'Nenhum',
        ],
      },
    ],
  },

  /* ── 6. Trabalho ── */
  {
    id: 'trabalho',
    titulo: 'Trabalho',
    descricao: 'Sua situação de trabalho hoje',
    minutos: 1,
    campos: [
      {
        id: 'situacao_trabalho',
        label: 'Sua situação atual de trabalho',
        tipo: 'radio',
        obrigatorio: true,
        opcoes: [
          'Empregado CLT',
          'Autônomo / Freelancer',
          'Empresário / Sócio',
          'Desempregado',
          'Aposentado / Pensionista',
          'Estudante',
          'Do lar',
          'Afastado por doença',
          'Servidor público',
          'Outros',
        ],
      },
      {
        id: 'profissao',
        label: 'Profissão',
        tipo: 'input',
        placeholder: 'Ex: Professora, Auxiliar administrativo...',
        obrigatorio: true,
      },
      {
        id: 'tempo_desempregado',
        label: 'Se desempregado, há quanto tempo?',
        tipo: 'input',
        placeholder: 'Ex: 6 meses',
        obrigatorio: false,
        condicional: { campo: 'situacao_trabalho', valor: 'Desempregado' },
      },
    ],
  },

  /* ── 7. Moradia e saúde ── */
  {
    id: 'moradia',
    titulo: 'Moradia e saúde',
    descricao: 'Última etapa',
    minutos: 1,
    campos: [
      {
        id: 'convenio_medico',
        label: 'Possui convênio médico?',
        tipo: 'radio',
        obrigatorio: true,
        opcoes: ['Sim', 'Não'],
      },
      {
        id: 'convenio_qual',
        label: 'Se sim, qual?',
        tipo: 'input',
        placeholder: 'Nome do convênio',
        obrigatorio: false,
        condicional: { campo: 'convenio_medico', valor: 'Sim' },
      },
      {
        id: 'condicao_moradia',
        label: 'Condições de Moradia',
        tipo: 'radio',
        obrigatorio: true,
        opcoes: ['Própria', 'Alugada', 'Cedida', 'Ocupação'],
      },
      {
        id: 'despesas_medicas',
        label: 'Despesas médicas mensais atuais',
        tipo: 'currency',
        placeholder: 'R$ 0,00',
        obrigatorio: true,
      },
    ],
  },
];

/* ── Props ────────────────────────────────────────────── */
