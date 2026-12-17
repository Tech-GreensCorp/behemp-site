/**
 * Tradução dos erros do Clerk para o paciente — função pura.
 *
 * Existe porque o cadastro do agendamento público (`components/shared/agendamento-cadastro.tsx`)
 * precisa dos mesmos textos de `/registrar-se`, onde a tradução mora DENTRO do componente
 * (um closure de página de produção que não se importa). Os textos são os mesmos; se um mudar
 * lá, mude aqui.
 */

type ErroDoClerk = {
  message?: string;
  code?: string;
  errors?: Array<{ message?: string; code?: string; meta?: { paramName?: string } }>;
};

export interface ErroTraduzido {
  mensagem: string;
  /** O e-mail já tem conta: a tela oferece "Já tenho conta" em vez de só mostrar o erro. */
  emailJaExiste: boolean;
}

export function traduzirErroDoClerk(erro: unknown): ErroTraduzido {
  const e = (erro ?? {}) as ErroDoClerk;
  const msg = e.message || e.errors?.[0]?.message || '';
  const codigo = e.code || e.errors?.[0]?.code || '';
  const minuscula = msg.toLowerCase();

  if (
    codigo === 'form_identifier_exists' ||
    minuscula.includes('already in use') ||
    minuscula.includes('exists')
  ) {
    return { mensagem: 'Este endereço de e-mail já está em uso.', emailJaExiste: true };
  }

  const nao = (mensagem: string): ErroTraduzido => ({ mensagem, emailJaExiste: false });

  if (codigo === 'form_password_length_too_short') {
    return nao('A senha deve conter no mínimo 8 caracteres.');
  }
  if (codigo === 'form_param_format_invalid') {
    const parametro = e.errors?.[0]?.meta?.paramName || '';
    if (parametro === 'email_address') return nao('Por favor, insira um e-mail válido.');
    if (parametro === 'phone_number') return nao('Por favor, insira um telefone válido com DDD.');
  }
  if (minuscula.includes('password must be at least 8 characters')) {
    return nao('A senha deve conter no mínimo 8 caracteres.');
  }
  if (minuscula.includes('invalid code') || minuscula.includes('incorrect code')) {
    return nao('Código de verificação inválido ou expirado.');
  }
  return nao(msg || 'Ocorreu um erro. Por favor, verifique os dados e tente novamente.');
}
