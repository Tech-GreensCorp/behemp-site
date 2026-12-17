'use client';

import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { useEffect, useRef, useState } from 'react';
import { LINKS_DA_NAV } from './constantes';
import { MOSTRAR_AGENDAR_NO_CABECALHO } from '@/lib/agendamento/cabecalho';
import { Icone, Rolo, Seta } from './icones';

/**
 * Navegação fixa da home: some ao rolar para baixo, volta ao subir, e ganha fundo
 * de vidro depois de 30px. As classes de rolagem vão direto no DOM (sem estado),
 * para não re-renderizar a cada evento de scroll.
 */
export function NavDaHome() {
  const [aberto, setAberto] = useState(false);
  // "Agendar consulta" só para quem ainda não entrou: quem tem sessão agenda pelo painel.
  const { isLoaded, isSignedIn } = useAuth();
  const mostrarAgendar = MOSTRAR_AGENDAR_NO_CABECALHO && isLoaded && !isSignedIn;
  const navRef = useRef<HTMLElement>(null);
  const abertoRef = useRef(aberto);

  useEffect(() => {
    abertoRef.current = aberto;
  }, [aberto]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let ultimoY = 0;

    // A barra não tem fundo: descobre se o que está atrás dela é claro ou escuro,
    // para as palavras trocarem de cor e continuarem legíveis.
    const luminancia = (cor: string) => {
      const m = cor.match(/[\d.]+/g);
      if (!m || (m[3] !== undefined && Number(m[3]) < 0.35)) return -1;
      return (0.2126 * Number(m[0]) + 0.7152 * Number(m[1]) + 0.0722 * Number(m[2])) / 255;
    };
    const SECOES_ESCURAS =
      '.tales, .data, .film, .final2, .foot, .scard.c1, .scard.c3, .step.final';
    const tomEm = (x: number, y: number) => {
      let el: Element | null | undefined = document
        .elementsFromPoint(x, y)
        .find((e) => !nav.contains(e) && !e.classList.contains('grain'));
      if (el?.closest(SECOES_ESCURAS)) return 0.1;
      while (el && el !== document.documentElement) {
        if (/^(VIDEO|CANVAS|IMG)$/.test(el.tagName)) return 0.2;
        const l = luminancia(getComputedStyle(el).backgroundColor);
        if (l >= 0) return l;
        el = el.parentElement;
      }
      return 1;
    };
    let quadro = 0;
    const atualizarTom = () => {
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const y = nav.getBoundingClientRect().bottom - 18;
        const l = (tomEm(window.innerWidth * 0.3, y) + tomEm(window.innerWidth * 0.5, y)) / 2;
        nav.classList.toggle('on-dark', l < 0.45);
      });
    };

    const aoRolar = () => {
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 30);
      nav.classList.toggle('is-hidden', y > 400 && y > ultimoY && !abertoRef.current);
      ultimoY = y;
      atualizarTom();
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    atualizarTom();
    return () => {
      window.removeEventListener('scroll', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  const fechar = () => setAberto(false);

  return (
    <>
      <header className="nav" ref={navRef}>
        <div className="wrap">
          <a href="#topo" className="logo" aria-label="Be4Hope, início">
            <b>be.</b>
            <small>4hope</small>
          </a>
          <nav className="nav-links" aria-label="Principal">
            {LINKS_DA_NAV.map((l) => (
              <a key={l.href} href={l.href}>
                {l.rotulo}
              </a>
            ))}
          </nav>
          <div className="nav-cta">
            <Link href="/entrar" className="entrar">
              Entrar
            </Link>
            {mostrarAgendar && (
              <Link href="/agendamento" className="btn">
                <Rolo>Agendar consulta</Rolo>
                <Seta />
              </Link>
            )}
            <a href="#comecar" className="btn">
              <Rolo>Agendar triagem</Rolo>
              <Seta />
            </a>
            <button
              type="button"
              className="menu-btn"
              aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={aberto}
              onClick={() => setAberto((v) => !v)}
            >
              <Icone nome="menu" />
            </button>
          </div>
        </div>
      </header>
      <div className={aberto ? 'mnav open' : 'mnav'}>
        {LINKS_DA_NAV.map((l) => (
          <a key={l.href} href={l.href} onClick={fechar}>
            {l.rotulo}
          </a>
        ))}
        <Link href="/entrar" onClick={fechar}>
          Entrar
        </Link>
        {mostrarAgendar && (
          <Link href="/agendamento" className="btn" onClick={fechar}>
            Agendar consulta
          </Link>
        )}
        <a href="#comecar" className="btn" onClick={fechar}>
          Agendar triagem gratuita
        </a>
      </div>
    </>
  );
}
