'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { PERGUNTAS } from './constantes';
import { Icone } from './icones';

const DESKTOP = '(min-width: 961px)';

/**
 * FAQ: no computador sempre há uma resposta aberta, mostrada ao lado da lista;
 * no celular vira acordeão comum (pode fechar todas).
 */
export function Duvidas() {
  const [aberta, setAberta] = useState(0);
  const listaRef = useRef<HTMLDivElement>(null);
  const primeira = useRef(true);

  const escolher = (e: MouseEvent, i: number) => {
    e.preventDefault();
    const desktop = window.matchMedia(DESKTOP).matches;
    if (i === aberta) {
      if (!desktop) setAberta(-1);
      return;
    }
    setAberta(i);
  };

  // A resposta no desktop é absoluta: a lista precisa da altura dela para não sobrepor.
  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return;
    const mq = window.matchMedia(DESKTOP);
    const ajustar = () => {
      const resp = lista.querySelector<HTMLElement>('details[open] .ans');
      lista.style.minHeight = mq.matches && resp ? `${resp.offsetHeight}px` : '';
    };
    ajustar();
    mq.addEventListener('change', ajustar);
    return () => mq.removeEventListener('change', ajustar);
  }, [aberta]);

  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    const resp = listaRef.current?.querySelector('details[open] .ans');
    if (resp && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        resp,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' },
      );
    }
    ScrollTrigger.refresh();
  }, [aberta]);

  return (
    <div className="list" id="faq" ref={listaRef}>
      {PERGUNTAS.map(([pergunta, resposta], i) => (
        <details key={pergunta} open={i === aberta}>
          <summary onClick={(e) => escolher(e, i)}>
            <span className="n">{String(i + 1).padStart(2, '0')}</span>
            <span className="t">{pergunta}</span>
            <span className="go" aria-hidden="true">
              <Icone nome="seta" />
            </span>
          </summary>
          <div className="ans glass spot">
            <span className="lbl">Resposta</span>
            <p>{resposta}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
