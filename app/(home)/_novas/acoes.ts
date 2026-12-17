'use server';

/**
 * Ações das páginas novas: as MESMAS actions oficiais (Leads de ebooks e Contato do painel),
 * carregadas só quando a pessoa envia o formulário.
 *
 * Importá-las direto carregaria o módulo do banco (lib/db) junto com a página; sem DATABASE_URL
 * isso derruba a tela inteira (mesmo caso de novo-entrar/_components/entrar-sob-demanda.ts).
 */

type Resultado = { sucesso: boolean; erro?: string };

export async function cadastrarLeadEbook(dados: {
  nome: string;
  email: string;
  telefone: string;
  ebookId: string;
  ebookTitle: string;
}): Promise<Resultado> {
  const { salvarLeadEbook } = await import('@/app/(public)/_actions/ebooks');
  const r = await salvarLeadEbook(dados);
  return { sucesso: r.sucesso, erro: r.erro };
}

export async function enviarContato(dados: {
  nome: string;
  email: string;
  assunto: string;
  mensagem: string;
}): Promise<Resultado> {
  const { enviarMensagemContato } = await import('@/app/(public)/_actions/contato');
  const r = await enviarMensagemContato(dados);
  return { sucesso: r.sucesso, erro: r.erro };
}
