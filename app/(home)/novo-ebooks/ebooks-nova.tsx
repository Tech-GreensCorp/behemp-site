'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { EBOOKS, type Ebook, ITENS_DO_EBOOK } from '../_novas/dados';
import { Icone } from '../_novas/icones';
import { JanelaEbook, type JanelaEbookRef } from '../_novas/janela-ebook';
import { Rodape, Topo } from '../_novas/topo';

function Capa({ e }: { e: Ebook }) {
  return (
    <div className="capa" style={{ background: e.cor }}>
      <span className="selo-capa">{e.selo}</span>
      <b>{e.titulo}</b>
      <span className="marca">be.</span>
    </div>
  );
}

/** Posição de cada livro na estante: -1 à esquerda, 0 na frente, 1 à direita. */
function posicao(k: number, atual: number, total: number) {
  let p = k - atual;
  if (p > 1) p -= total;
  if (p < -1) p += total;
  return p;
}

export function EbooksNova() {
  const [atual, setAtual] = useState(0);
  const janela = useRef<JanelaEbookRef>(null);
  const toque = useRef<number | null>(null);
  const e = EBOOKS[atual];
  const total = EBOOKS.length;
  const mostrar = (i: number) => setAtual((i + total) % total);

  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo atual="ebooks" />
        <main className="largura conteudo">
          <section className="leitor">
            <div>
              <span className="selo">Estante Be4Hope</span>
              <h1>
                Escolha um guia e <em>leve com você.</em>
              </h1>
              <p>
                Passe pelos livros da estante, veja o que cada um ensina e baixe o PDF de graça.
              </p>
              <div key={e.id} className="painel trocando" aria-live="polite">
                <span className="rotulo">{e.selo}</span>
                <h2>{e.titulo}</h2>
                <p>{e.resumo}</p>
                <ul>
                  {(ITENS_DO_EBOOK[e.id] ?? []).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="acoes">
                  <button className="botao" type="button" onClick={() => janela.current?.pedir(e)}>
                    <Icone nome="baixar" />
                    Baixar grátis
                  </button>
                  <span className="meta">
                    <span>{e.paginas} páginas</span>
                    <span>PDF · {e.tamanho}</span>
                  </span>
                </div>
              </div>
            </div>
            <div>
              <div
                className="prateleira"
                onTouchStart={(ev) => (toque.current = ev.touches[0].clientX)}
                onTouchEnd={(ev) => {
                  if (toque.current === null) return;
                  const dx = ev.changedTouches[0].clientX - toque.current;
                  if (Math.abs(dx) > 40) mostrar(atual + (dx < 0 ? 1 : -1));
                  toque.current = null;
                }}
              >
                {EBOOKS.map((livro, k) => {
                  const p = posicao(k, atual, total);
                  return (
                    <button
                      key={livro.id}
                      className="livro3d"
                      type="button"
                      data-pos={p}
                      tabIndex={p === 0 ? 0 : -1}
                      aria-label={p === 0 ? `Baixar ${livro.titulo}` : `Ver ${livro.titulo}`}
                      onClick={() => (p === 0 ? janela.current?.pedir(livro) : mostrar(k))}
                    >
                      <Capa e={livro} />
                    </button>
                  );
                })}
              </div>
              <div className="controles">
                <button
                  className="seta"
                  type="button"
                  aria-label="Livro anterior"
                  onClick={() => mostrar(atual - 1)}
                >
                  <Icone nome="esq" tamanho={20} />
                </button>
                <div className="pontos">
                  {EBOOKS.map((livro, k) => (
                    <button
                      key={livro.id}
                      type="button"
                      aria-label={`Ver ${livro.titulo}`}
                      aria-current={k === atual}
                      onClick={() => mostrar(k)}
                    />
                  ))}
                </div>
                <button
                  className="seta"
                  type="button"
                  aria-label="Próximo livro"
                  onClick={() => mostrar(atual + 1)}
                >
                  <Icone nome="dir" tamanho={20} />
                </button>
              </div>
            </div>
          </section>
          <section className="faixa">
            <div>
              <b>Escrito por especialistas</b>
              <p>Conteúdo revisado pela equipe clínica da Be4Hope.</p>
            </div>
            <div>
              <b>Linguagem simples</b>
              <p>Feito para pacientes e famílias, sem jargão.</p>
            </div>
            <div>
              <b>Quer ajuda com o seu caso?</b>
              <p>
                <Link href="/nova-triagem">Faça a triagem gratuita →</Link>
              </p>
            </div>
          </section>
        </main>
        <Rodape />
        <JanelaEbook ref={janela} />
      </div>
    </div>
  );
}
