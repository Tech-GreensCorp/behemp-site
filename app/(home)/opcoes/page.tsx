import type { Metadata } from 'next';
import { VisorDeOpcoes } from './visor-de-opcoes';
import './opcoes.css';

/**
 * Página interna para a equipe de aprovação comparar as opções de visual das páginas
 * (Histórias, Ebooks, Programas de Acesso e Contato). Cada opção é uma página estática em
 * `public/opcoes/*.html`; aqui elas aparecem lado a lado e o botão desliza de uma para a outra.
 * Não mexe em nenhuma página do site. Fora do Google.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { absolute: 'Opções de visual · Be4Hope' },
};

export default async function PaginaOpcoes({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[]; opcao?: string | string[] }>;
}) {
  // Abre na página e opção do endereço (?pagina=ebooks&opcao=b), para dar para mandar o link.
  const { pagina, opcao } = await searchParams;
  return (
    <VisorDeOpcoes
      paginaInicial={typeof pagina === 'string' ? pagina : null}
      opcaoInicial={typeof opcao === 'string' ? opcao : null}
    />
  );
}
