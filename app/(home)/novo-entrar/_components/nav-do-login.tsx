'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icone, Rolo, Seta } from '../../_components/icones';

/** Mesmos destinos do menu do site; aqui eles levam às páginas reais, não a âncoras da home. */
const LINKS = [
  { rotulo: 'Quem somos', href: '/nova-home#quem-somos' },
  { rotulo: 'Triagem', href: '/nova-triagem' },
  { rotulo: 'Histórias', href: '/nova-historias' },
  { rotulo: 'Ebooks', href: '/novo-ebooks' },
  { rotulo: 'Programas de Acesso', href: '/novo-programa' },
  { rotulo: 'Contato', href: '/novo-contato' },
] as const;

/** Navegação da tela de login, no visual da nova home (logo "be.", botão laranja, menu redondo). */
export function NavDoLogin() {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  return (
    <>
      <header className="nav lg-nav">
        <div className="wrap">
          <Link href="/nova-home" className="logo" aria-label="Be4Hope, início">
            <b>be.</b>
            <small>4hope</small>
          </Link>
          <nav className="nav-links" aria-label="Principal">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.rotulo}
              </Link>
            ))}
          </nav>
          <div className="nav-cta">
            <Link href="/novo-registrar" className="entrar">
              Registrar-se
            </Link>
            <Link href="/nova-triagem" className="btn">
              <Rolo>Agendar triagem</Rolo>
              <Seta />
            </Link>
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
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={fechar}>
            {l.rotulo}
          </Link>
        ))}
        <Link href="/novo-registrar" onClick={fechar}>
          Registrar-se
        </Link>
        <Link href="/nova-triagem" className="btn" onClick={fechar}>
          Agendar triagem gratuita
        </Link>
      </div>
    </>
  );
}
