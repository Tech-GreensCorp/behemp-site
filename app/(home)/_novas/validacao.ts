/** Regras dos formulários das páginas novas (mesmas mensagens das prévias aprovadas). */

export type Erros = Record<string, string>;

export const REGRAS = {
  nome(v: string) {
    const t = v.trim();
    if (!t) return 'Conte para a gente o seu nome.';
    if (t.split(/\s+/).length < 2) return 'Escreva nome e sobrenome.';
    return '';
  },
  email(v: string) {
    const t = v.trim();
    if (!t) return 'Informe o seu e-mail.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? '' : 'Este e-mail parece incompleto.';
  },
  telefone(v: string) {
    const d = v.replace(/\D/g, '');
    if (!d) return 'Informe o seu WhatsApp.';
    return d.length >= 10 ? '' : 'Inclua o DDD e o número completo.';
  },
  mensagem(v: string) {
    const t = v.trim();
    if (!t) return 'Escreva a sua mensagem.';
    return t.length >= 10 ? '' : 'Conte um pouco mais (pelo menos 10 letras).';
  },
  aceite(v: boolean) {
    return v ? '' : 'Precisamos do seu aceite para continuar.';
  },
};

/** Devolve só os campos com erro. */
export function validar<T extends Record<string, string | boolean>>(
  valores: T,
  regras: Partial<Record<keyof T, keyof typeof REGRAS>>,
): Erros {
  const erros: Erros = {};
  for (const campo of Object.keys(regras) as (keyof T)[]) {
    const regra = regras[campo]!;
    const msg = (REGRAS[regra] as (v: never) => string)(valores[campo] as never);
    if (msg) erros[campo as string] = msg;
  }
  return erros;
}
