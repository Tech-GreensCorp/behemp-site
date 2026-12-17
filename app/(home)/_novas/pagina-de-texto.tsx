import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import { Seta } from './icones';
import { Rodape, Topo } from './topo';

export type SecaoDeTexto = {
  id: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  titulo: string;
  conteudo: ReactNode;
};

/**
 * Página longa de texto (regulamento, privacidade, termos) no visual das páginas novas:
 * título grande, índice que acompanha a rolagem no computador e cada seção num cartão.
 */
export function PaginaDeTexto({
  selo,
  titulo,
  destaque,
  intro,
  nota,
  secoes,
  chamada,
}: {
  selo: string;
  titulo: string;
  destaque: string;
  intro: string;
  nota?: ReactNode;
  secoes: SecaoDeTexto[];
  chamada: {
    titulo: ReactNode;
    texto: string;
    contato?: ReactNode;
    botao: { href: string; rotulo: string };
  };
}) {
  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo />
        <main className="largura conteudo texto-longo">
          <header className="tl-cabeca">
            <span className="selo">{selo}</span>
            <h1>
              {titulo} <em>{destaque}</em>
            </h1>
            <p>{intro}</p>
            {nota && <div className="tl-nota">{nota}</div>}
          </header>

          <div className="tl-corpo">
            <nav className="tl-indice" aria-label="Nesta página">
              <span className="rotulo">Nesta página</span>
              <ol>
                {secoes.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.titulo}</a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="tl-secoes">
              {secoes.map((s) => (
                <section key={s.id} id={s.id} className="tl-secao">
                  <div className="tl-secao-topo">
                    <span className="tl-icone">
                      <s.icon size={20} />
                    </span>
                    <h2>{s.titulo}</h2>
                  </div>
                  <div className="tl-texto">{s.conteudo}</div>
                </section>
              ))}

              <section className="tl-chamada">
                <h2>{chamada.titulo}</h2>
                <p>{chamada.texto}</p>
                {chamada.contato && <div className="tl-contato">{chamada.contato}</div>}
                <Link className="botao claro grande" href={chamada.botao.href}>
                  {chamada.botao.rotulo} <Seta />
                </Link>
              </section>
            </div>
          </div>
        </main>
        <Rodape />
      </div>
    </div>
  );
}
