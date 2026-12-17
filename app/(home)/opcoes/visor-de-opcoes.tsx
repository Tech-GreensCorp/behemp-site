'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

type Pagina = {
  id: string;
  nome: string;
  /** Nome curto para o celular. */
  curto?: string;
  /** Opções de visual (A, B, C). Vazio = página pronta, mostrada sem opções. */
  opcoes: readonly string[];
  /** Endereço da página pronta. */
  src?: string;
};

const PAGINAS: readonly Pagina[] = [
  { id: 'site', nome: 'Site', opcoes: [], src: '/nova-home' },
  { id: 'login', nome: 'Login', opcoes: [], src: '/novo-entrar' },
  { id: 'historias', nome: 'Histórias', opcoes: ['Editorial', 'Imersiva', 'Mural'] },
  { id: 'ebooks', nome: 'Ebooks', opcoes: ['Biblioteca', 'Destaque', 'Estante'] },
  {
    id: 'programa',
    nome: 'Programas de Acesso',
    curto: 'Programas',
    opcoes: ['Guia em etapas', 'Checklist', 'Simulador'],
  },
  { id: 'contato', nome: 'Contato', opcoes: ['Canais em cartões', 'Conversa', 'Central de ajuda'] },
];

const LETRAS = ['A', 'B', 'C'] as const;

function indiceDaPagina(id: string | null) {
  const i = PAGINAS.findIndex((p) => p.id === id);
  return i < 0 ? 0 : i;
}

/** Mostra as opções de cada página lado a lado; o botão desliza entre elas. */
export function VisorDeOpcoes() {
  const [pagina, setPagina] = useState(0);
  const [opcao, setOpcao] = useState(0);
  const atual = PAGINAS[pagina];
  const pronta = atual.opcoes.length === 0;
  const total = pronta ? 1 : LETRAS.length;
  const prontaRef = useRef(pronta);
  const palcoRef = useRef<HTMLElement>(null);
  useEffect(() => {
    prontaRef.current = pronta;
  }, [pronta]);

  // Abre na página e opção do endereço (?pagina=ebooks&opcao=b), para dar para mandar o link.
  useEffect(() => {
    const busca = new URLSearchParams(window.location.search);
    setPagina(indiceDaPagina(busca.get('pagina')));
    const letra = (busca.get('opcao') || 'a').toUpperCase();
    const i = LETRAS.indexOf(letra as (typeof LETRAS)[number]);
    setOpcao(i < 0 ? 0 : i);
  }, []);

  // Mantém o endereço em dia com o que está na tela.
  useEffect(() => {
    const url = pronta
      ? `/opcoes?pagina=${atual.id}`
      : `/opcoes?pagina=${atual.id}&opcao=${LETRAS[opcao].toLowerCase()}`;
    window.history.replaceState(null, '', url);
  }, [atual.id, opcao, pronta]);

  const irPara = useCallback((i: number) => {
    setOpcao(Math.max(0, Math.min(LETRAS.length - 1, i)));
  }, []);

  // Setas do teclado também trocam a opção.
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (prontaRef.current) return;
      if (e.key === 'ArrowRight') setOpcao((o) => Math.min(LETRAS.length - 1, o + 1));
      if (e.key === 'ArrowLeft') setOpcao((o) => Math.max(0, o - 1));
    }
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  // O palco nunca rola: uma opção que chama scrollIntoView ou segue uma âncora pode empurrá-lo
  // e mostrar a opção vizinha. Volta para o lugar na hora.
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco) return;
    const prender = () => {
      if (palco.scrollLeft || palco.scrollTop) palco.scrollTo(0, 0);
    };
    palco.addEventListener('scroll', prender);
    return () => palco.removeEventListener('scroll', prender);
  }, []);

  // O menu de dentro de cada opção pede para trocar de página (mantém a mesma letra).
  useEffect(() => {
    function mensagem(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      const dados = e.data as { tipo?: string; pagina?: string } | null;
      if (dados?.tipo !== 'be4hope-opcoes' || !dados.pagina) return;
      setPagina(indiceDaPagina(dados.pagina));
    }
    window.addEventListener('message', mensagem);
    return () => window.removeEventListener('message', mensagem);
  }, []);

  return (
    <div className="op" style={{ '--n': total } as CSSProperties}>
      <header className="op-barra">
        <span className="op-logo" aria-hidden="true">
          be.
        </span>
        <b className="op-titulo">Opções de visual</b>

        <nav className="op-paginas" aria-label="Página">
          {PAGINAS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={i === pagina}
              onClick={() => {
                setPagina(i);
                setOpcao(0);
              }}
              title={p.nome}
            >
              <span className="op-nome-longo">{p.nome}</span>
              <span className="op-nome-curto">{p.curto ?? p.nome}</span>
            </button>
          ))}
        </nav>

        {pronta ? (
          <span className="op-pronta">Página pronta · sem opções</span>
        ) : (
          <div className="op-troca" role="group" aria-label="Opção">
            {LETRAS.map((letra, i) => (
              <button
                key={letra}
                type="button"
                aria-pressed={i === opcao}
                onClick={() => irPara(i)}
              >
                Opção {letra}
                <small>{atual.opcoes[i]}</small>
              </button>
            ))}
            <span className="op-troca-fundo" data-lado={opcao} aria-hidden="true" />
          </div>
        )}
      </header>

      <main className="op-palco" ref={palcoRef}>
        {pronta ? (
          <iframe
            key={atual.id}
            className="op-inteira"
            src={atual.src}
            title={`${atual.nome} (página pronta)`}
          />
        ) : (
          <>
            <div
              className="op-trilho"
              style={{ transform: `translateX(-${(opcao * 100) / total}%)` }}
            >
              {LETRAS.map((letra, i) => (
                <iframe
                  key={`${atual.id}-${letra}`}
                  src={`/opcoes/${atual.id}-${letra.toLowerCase()}.html`}
                  title={`${atual.nome}, opção ${letra}: ${atual.opcoes[i]}`}
                  tabIndex={i === opcao ? 0 : -1}
                  aria-hidden={i !== opcao}
                />
              ))}
            </div>

            <button
              type="button"
              className="op-seta esquerda"
              onClick={() => irPara(opcao - 1)}
              disabled={opcao === 0}
              aria-label={opcao > 0 ? `Ver a opção ${LETRAS[opcao - 1]}` : 'Primeira opção'}
            >
              ←
            </button>
            <button
              type="button"
              className="op-seta direita"
              onClick={() => irPara(opcao + 1)}
              disabled={opcao === total - 1}
              aria-label={opcao < total - 1 ? `Ver a opção ${LETRAS[opcao + 1]}` : 'Última opção'}
            >
              →
            </button>
          </>
        )}
      </main>
    </div>
  );
}
