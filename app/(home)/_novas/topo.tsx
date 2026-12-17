'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export type PaginaNova = 'historias' | 'ebooks' | 'programa' | 'contato';

const LINKS: { rotulo: string; href: string; pagina?: PaginaNova }[] = [
  { rotulo: 'Quem somos', href: '/nova-home#quem-somos' },
  { rotulo: 'Triagem', href: '/nova-triagem' },
  { rotulo: 'Histórias', href: '/nova-historias', pagina: 'historias' },
  { rotulo: 'Ebooks', href: '/novo-ebooks', pagina: 'ebooks' },
  { rotulo: 'Programas de Acesso', href: '/novo-programa', pagina: 'programa' },
  { rotulo: 'Contato', href: '/novo-contato', pagina: 'contato' },
];

/** Topo das páginas novas (o visual aprovado nas opções). */
export function Topo({ atual, escuro = false }: { atual?: PaginaNova; escuro?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!aberto) return;
    function fora(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    }
    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberto(false);
    }
    document.addEventListener('click', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('click', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  return (
    <header
      ref={ref}
      className={`topo largura${escuro ? 'topo-escuro' : ''}${aberto ? 'aberto' : ''}`}
    >
      <Link className="topo-logo" href="/nova-home" aria-label="Be4Hope, página inicial">
        <span>be.</span>
        <span>4hope</span>
      </Link>
      <nav className="topo-nav" id="menu-novas" aria-label="Principal">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={atual && l.pagina === atual ? 'page' : undefined}
            onClick={() => setAberto(false)}
          >
            {l.rotulo}
          </Link>
        ))}
        <Link className="botao" href="/nova-triagem" onClick={() => setAberto(false)}>
          Agendar triagem
        </Link>
      </nav>
      <Link className="botao pequeno" href="/nova-triagem">
        Agendar triagem
      </Link>
      <button
        className="topo-menu"
        type="button"
        aria-controls="menu-novas"
        aria-expanded={aberto}
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setAberto((v) => !v)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
    </header>
  );
}

export function Rodape() {
  return (
    <footer className="rodape largura">
      <span>© 2026 Be4Hope · Organização sem fins lucrativos · São Paulo, SP</span>
      <nav aria-label="Institucional">
        <Link href="/nova-privacidade">Privacidade</Link>
        <Link href="/novos-termos">Termos de uso</Link>
        <Link href="/novo-entrar">Entrar</Link>
      </nav>
    </footer>
  );
}
