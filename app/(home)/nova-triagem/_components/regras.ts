import type { Campo, Etapa } from './etapas';

/**
 * Máscaras e validações da nova triagem. São as MESMAS regras da triagem oficial
 * (`components/shared/triagem-form.tsx`); aqui elas devolvem a mensagem de erro em vez de
 * mostrar um toast, para a tela poder mostrar o aviso junto do campo.
 */

const CAMPOS_SO_NUMERO = new Set([
  'peso',
  'altura',
  'total_residencia',
  'num_criancas',
  'num_idosos',
  'num_deficiencia',
]);

export function aplicarMascara(id: string, valor: string): string {
  const d = valor.replace(/\D/g, '');

  if (id === 'cpf' || id === 'cpf_responsavel') {
    const n = d.slice(0, 11);
    return n
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }
  if (id === 'data_nascimento') {
    const n = d.slice(0, 8);
    return n.replace(/^(\d{2})(\d)/, '$1/$2').replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
  }
  if (id === 'telefone') {
    const n = d.slice(0, 11);
    if (n.length <= 2) return n ? `(${n}` : '';
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  }
  if (id === 'cep') {
    const n = d.slice(0, 8);
    return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
  }
  if (CAMPOS_SO_NUMERO.has(id)) return d;
  if (id === 'renda_total' || id === 'despesas_medicas') {
    if (!d) return '';
    return (parseInt(d, 10) / 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return valor;
}

export function validarCPF(cpf: string): boolean {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  let soma = 0;
  for (let i = 1; i <= 9; i++) soma += parseInt(cpf[i - 1], 10) * (11 - i);
  let resto = (soma * 10) % 11;
  if (resto >= 10) resto = 0;
  if (resto !== parseInt(cpf[9], 10)) return false;
  soma = 0;
  for (let i = 1; i <= 10; i++) soma += parseInt(cpf[i - 1], 10) * (12 - i);
  resto = (soma * 10) % 11;
  if (resto >= 10) resto = 0;
  return resto === parseInt(cpf[10], 10);
}

export function campoVisivel(campo: Campo, dados: Record<string, string>): boolean {
  if (!campo.condicional) return true;
  return dados[campo.condicional.campo] === campo.condicional.valor;
}

/** Erro de um campo, ou `null` se estiver ok. */
function erroDoCampo(
  campo: Campo,
  dados: Record<string, string>,
  marcados: Record<string, string[]>,
  arquivo: File | null,
): string | null {
  const val = (dados[campo.id] ?? '').trim();

  if (campo.obrigatorio) {
    if (campo.tipo === 'checkbox-group') {
      if (!(marcados[campo.id] ?? []).length) return 'Escolha pelo menos uma opção.';
    } else if (campo.tipo === 'file') {
      if (!arquivo) return 'Anexe o arquivo.';
    } else if (!val) {
      return campo.tipo === 'radio' || campo.tipo === 'select'
        ? 'Escolha uma opção.'
        : 'Preencha este campo.';
    }
  }
  if (!val) return null;

  switch (campo.id) {
    case 'nome_paciente':
      if (val.split(/\s+/).length < 2) return 'Informe o nome completo (nome e sobrenome).';
      if (val.length > 80) return 'Use no máximo 80 caracteres.';
      return null;
    case 'email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'E-mail inválido (ex.: nome@email.com).';
      if (val.length > 100) return 'Use no máximo 100 caracteres.';
      return null;
    case 'cpf':
    case 'cpf_responsavel': {
      const n = val.replace(/\D/g, '');
      if (n.length !== 11) return 'O CPF tem 11 dígitos.';
      if (!validarCPF(n)) return 'CPF inválido. Confira os números.';
      return null;
    }
    case 'telefone': {
      const n = val.replace(/\D/g, '').length;
      return n < 10 || n > 11 ? 'Informe o telefone com DDD (10 ou 11 dígitos).' : null;
    }
    case 'data_nascimento': {
      const n = val.replace(/\D/g, '');
      if (n.length !== 8) return 'Use o formato DD/MM/AAAA.';
      const dia = +n.slice(0, 2);
      const mes = +n.slice(2, 4);
      const ano = +n.slice(4, 8);
      const data = new Date(ano, mes - 1, dia);
      if (
        data.getFullYear() !== ano ||
        data.getMonth() !== mes - 1 ||
        data.getDate() !== dia ||
        ano < 1900 ||
        data > new Date()
      ) {
        return 'Data inválida ou no futuro.';
      }
      return null;
    }
    case 'cep':
      return val.replace(/\D/g, '').length !== 8 ? 'O CEP tem 8 dígitos.' : null;
    case 'peso': {
      const n = parseFloat(val);
      return isNaN(n) || n <= 0 || n > 300 || val.length > 6
        ? 'Informe um peso entre 1 e 300 kg.'
        : null;
    }
    case 'altura': {
      const n = parseInt(val, 10);
      return isNaN(n) || n < 30 || n > 250 ? 'Informe uma altura entre 30 e 250 cm.' : null;
    }
    case 'total_residencia': {
      const n = parseInt(val, 10);
      return isNaN(n) || n <= 0 || n > 30 ? 'Informe um número entre 1 e 30.' : null;
    }
    case 'num_criancas':
    case 'num_idosos':
    case 'num_deficiencia': {
      const n = parseInt(val, 10);
      return isNaN(n) || n < 0 || n > 30 ? 'Informe um número entre 0 e 30.' : null;
    }
    case 'renda_total': {
      const n = parseFloat(val.replace(/\./g, '').replace(',', '.'));
      if (isNaN(n) || n < 0) return 'Informe uma renda mensal válida.';
      if (n > 1_000_000) return 'O valor passa do limite de R$ 1.000.000,00.';
      return null;
    }
    default:
      return null;
  }
}

/** Valida a etapa inteira. Devolve um mapa campo → mensagem (vazio = tudo certo). */
export function validarEtapa(
  etapa: Etapa,
  dados: Record<string, string>,
  marcados: Record<string, string[]>,
  arquivo: File | null,
): Record<string, string> {
  const erros: Record<string, string> = {};
  for (const campo of etapa.campos) {
    if (!campoVisivel(campo, dados)) continue;
    const erro = erroDoCampo(campo, dados, marcados, arquivo);
    if (erro) erros[campo.id] = erro;
  }
  if (etapa.id === 'familia' && !erros.num_criancas && !erros.num_idosos) {
    const total = parseInt(dados.total_residencia || '0', 10);
    const criancas = parseInt(dados.num_criancas || '0', 10);
    const idosos = parseInt(dados.num_idosos || '0', 10);
    if (criancas + idosos > total) {
      erros.num_idosos = 'Crianças + idosos não pode passar do total de pessoas na casa.';
    }
  }
  return erros;
}

/** Teclado e preenchimento automático certos para cada campo (celular). */
export function atributosDoCampo(id: string): {
  inputMode?: 'numeric' | 'tel' | 'email' | 'decimal' | 'text';
  autoComplete?: string;
  type?: string;
} {
  switch (id) {
    case 'nome_paciente':
      return { autoComplete: 'name' };
    case 'email':
      return { inputMode: 'email', autoComplete: 'email', type: 'email' };
    case 'telefone':
      return { inputMode: 'tel', autoComplete: 'tel', type: 'tel' };
    case 'cep':
      return { inputMode: 'numeric', autoComplete: 'postal-code' };
    case 'endereco':
      return { autoComplete: 'street-address' };
    case 'cpf':
    case 'cpf_responsavel':
    case 'data_nascimento':
    case 'altura':
    case 'total_residencia':
    case 'num_criancas':
    case 'num_idosos':
    case 'num_deficiencia':
    case 'renda_total':
    case 'despesas_medicas':
      return { inputMode: 'numeric', autoComplete: 'off' };
    case 'peso':
      return { inputMode: 'numeric', autoComplete: 'off' };
    default:
      return {};
  }
}
