'use client';

import { gsap } from 'gsap';
import { useState, type PointerEvent } from 'react';
import { CONDICOES } from './constantes';
import { Rolo, Seta } from './icones';

/**
 * Pílulas de condição. A seleção é só visual (ajuda a pessoa a se reconhecer);
 * nada é gravado nem enviado. O CTA leva ao início do acolhimento.
 */
export function Condicoes() {
  const [marcadas, setMarcadas] = useState<ReadonlySet<string>>(new Set());

  const alternar = (c: string, alvo: HTMLElement) => {
    setMarcadas((atual) => {
      const novo = new Set(atual);
      if (novo.has(c)) novo.delete(c);
      else novo.add(c);
      return novo;
    });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(alvo, { scale: 0.92 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' });
    }
  };

  // O círculo laranja do hover nasce de onde o cursor entrou.
  const origemDoHover = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };

  const n = marcadas.size;

  return (
    <div>
      <div className="pills" id="pills">
        {CONDICOES.map((c) => (
          <button
            key={c}
            type="button"
            className="pill"
            aria-pressed={marcadas.has(c)}
            onClick={(e) => alternar(c, e.currentTarget)}
            onPointerOver={origemDoHover}
          >
            <span className="chk">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 12 5 5 9-10" />
              </svg>
            </span>
            {c}
          </button>
        ))}
      </div>
      <div className="select-bar">
        <span className="count" aria-live="polite">
          <b>{n}</b> {n === 1 ? 'condição selecionada' : 'condições selecionadas'}
        </span>
        <a href="#comecar" className="btn">
          <Rolo>Iniciar acolhimento</Rolo>
          <Seta />
        </a>
      </div>
    </div>
  );
}
