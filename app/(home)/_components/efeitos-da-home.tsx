'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';

/**
 * Comportamento da home que não é estado de React: rolagem suave (Lenis), animações
 * ligadas ao scroll (GSAP + ScrollTrigger), o canvas dos números e as interações de
 * cursor. Tudo é desfeito ao sair da página (`ctx.revert`, `lenis.destroy`, listeners).
 *
 * Respeita `prefers-reduced-motion`: sem Lenis, sem canvas, sem animações de entrada.
 */
export function EfeitosDaHome({ raizId }: { raizId: string }) {
  useEffect(() => {
    const raiz = document.getElementById(raizId);
    if (!raiz) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = raiz) =>
      c.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = raiz) => [
      ...c.querySelectorAll<T>(s),
    ];
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const limpar: Array<() => void> = [];
    const ouvir = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window | Document,
      tipo: K | string,
      fn: (e: never) => void,
      opts?: AddEventListenerOptions,
    ) => {
      el.addEventListener(tipo, fn as EventListener, opts);
      limpar.push(() => el.removeEventListener(tipo, fn as EventListener, opts));
    };

    /* ---------- Lenis + GSAP ---------- */
    let lenis: Lenis | null = null;
    const tickLenis = (t: number) => lenis?.raf(t * 1000);
    if (!reduzir) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tickLenis);
      gsap.ticker.lagSmoothing(0);
    }

    // Âncoras internas (#secao) rolam suave; links para outras rotas seguem normais.
    ouvir(raiz, 'click', (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href') ?? '';
      if (id.length < 2) return;
      const alvo = document.querySelector<HTMLElement>(id);
      if (!alvo) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(alvo, { offset: -70, duration: 1.6 });
      else alvo.scrollIntoView();
    });

    // O <video> renderizado no servidor nem sempre sai com o atributo `muted`,
    // e sem ele o navegador recusa o autoplay.
    const video = $<HTMLVideoElement>('#film video');
    if (video) {
      video.muted = true;
      if (!reduzir) video.play().catch(() => {});
    }

    let raf = 0;
    const ctx = gsap.context(() => {
      /* ================= NÚMEROS EM PARTÍCULAS ================= */
      const dados = $('#numeros');
      if (dados) {
        const paineis = $$('.panel', dados);
        const pontos = $$('.steps-dots span', dados);
        if (reduzir) {
          dados.classList.add('is-static');
          $$('[data-to]', dados).forEach((el) => {
            el.textContent = Number(el.dataset.to).toLocaleString('pt-BR');
          });
        } else {
          iniciarParticulas(dados, paineis, pontos);
        }
      }

      /* ================= HISTÓRIAS ================= */
      let historia = 0;
      const mostrarHistoria = (k: number) => {
        if (k === historia) return;
        historia = k;
        $$('.tq blockquote').forEach((q, i) => q.classList.toggle('on', i === k));
        $$('.tales .who').forEach((q, i) => {
          q.classList.toggle('on', i === k);
          q.setAttribute('aria-pressed', String(i === k));
        });
        $$('.tales .bg img').forEach((q, i) => q.classList.toggle('on', i === k));
      };
      // As histórias não prendem mais a rolagem: a roda do mouse passa direto pela seção
      // e cada nome (Maria, Rita, João) é um botão que troca a história.
      $$('.tales .who').forEach((botao, i) => ouvir(botao, 'click', () => mostrarHistoria(i)));

      if (reduzir) return;

      /* ================= TILT E MAGNETISMO ================= */
      if (fino) {
        $$('.tilt').forEach((el) => {
          ouvir(el, 'pointermove', (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(10px)`;
          });
          ouvir(el, 'pointerleave', () => {
            el.style.transform = '';
          });
        });
        $$('.mag').forEach((el) => {
          const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
          const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
          ouvir(el, 'pointermove', (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.3);
            yTo((e.clientY - r.top - r.height / 2) * 0.4);
          });
          ouvir(el, 'pointerleave', () => {
            xTo(0);
            yTo(0);
          });
        });
        // O botão grande do CTA final segue o cursor dentro da seção.
        const grande = $('#bigCta');
        const fim = $('.final2');
        if (grande && fim) {
          const bx = gsap.quickTo(grande, 'x', { duration: 0.9, ease: 'power3' });
          const by = gsap.quickTo(grande, 'y', { duration: 0.9, ease: 'power3' });
          ouvir(fim, 'pointermove', (e: PointerEvent) => {
            const r = grande.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2 - Number(gsap.getProperty(grande, 'x')));
            const dy = e.clientY - (r.top + r.height / 2 - Number(gsap.getProperty(grande, 'y')));
            if (Math.hypot(dx, dy) < 420) {
              bx(dx * 0.35);
              by(dy * 0.35);
            } else {
              bx(0);
              by(0);
            }
          });
          ouvir(fim, 'pointerleave', () => {
            bx(0);
            by(0);
          });
        }
        // Hero: a orbe inclina com o mouse.
        const palco = $('#stageC');
        const tilt = $('.hero-c .orb-tilt');
        if (palco && tilt) {
          ouvir(palco, 'pointermove', (e: PointerEvent) => {
            const r = palco.getBoundingClientRect();
            tilt.style.transform = `rotateY(${((e.clientX - r.left) / r.width - 0.5) * 18}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 18}deg)`;
          });
          ouvir(palco, 'pointerleave', () => {
            tilt.style.transform = '';
          });
        }
      }

      /* ================= ANIMAÇÕES DE SCROLL ================= */
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero-c .line>span', {
          yPercent: 115,
          filter: 'blur(12px)',
          duration: 1.5,
          stagger: 0.1,
        })
        .from('.hero-c .orb', { scale: 0.4, opacity: 0, duration: 1.8 }, 0.1)
        .from('.hero-c .orb-pop img', { yPercent: 25, opacity: 0, duration: 1.6 }, 0.3)
        .from('.hero-c .orb-ring', { scale: 0.7, opacity: 0, duration: 1.6 }, 0.2)
        .from(
          '.hero-c .gchip',
          { scale: 0.6, opacity: 0, y: 20, duration: 1.1, stagger: 0.1, ease: 'back.out(1.8)' },
          0.7,
        )
        .from('.hero-c .c-in', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.45);
      gsap.to('#stageC', {
        yPercent: 14,
        scale: 0.92,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
      $$('.hero-c .gchip').forEach((g, i) =>
        gsap.to(g, {
          y: i % 2 ? 10 : -10,
          duration: 2.4 + i * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }),
      );

      gsap.to('#manifesto .w', {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
      gsap.from('.manifesto .sign > div', {
        y: 20,
        opacity: 0,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.manifesto .sign', start: 'top 90%', once: true },
      });

      const mm = gsap.matchMedia();
      mm.add({ d: '(min-width: 768px)', m: '(max-width: 767px)' }, (c) => {
        const desk = Boolean(c.conditions?.d);
        // No celular o vídeo aparece inteiro (16:9) num cartão, sem círculo nem tela fixa: ver home.css.
        if (!desk) return;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: '#film',
              start: 'top top',
              end: '+=110%',
              pin: true,
              scrub: 1,
            },
          })
          .fromTo(
            '#film .frame',
            // no celular o círculo começa menor, para caber inteiro na largura da tela
            { clipPath: desk ? 'circle(18% at 50% 50%)' : 'circle(21% at 50% 50%)' },
            { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut', duration: 1 },
          )
          .fromTo(
            '#film video',
            { scale: desk ? 1.25 : 1.08 },
            { scale: 1, ease: 'none', duration: 1 },
            0,
          )
          .from('#film .cap > *', { y: 40, opacity: 0, stagger: 0.1, duration: 0.4 }, 0.6);
      });
      mm.add('(min-width: 861px)', () => {
        const cartoes = $$('.scard');
        cartoes.forEach((cartao, i) => {
          const proximo = cartoes[i + 1];
          if (!proximo) return;
          gsap.fromTo(
            cartao,
            { scale: 1, filter: 'brightness(1)' },
            {
              scale: 0.9 + i * 0.015,
              filter: 'brightness(0.9)',
              ease: 'none',
              scrollTrigger: { trigger: proximo, start: 'top bottom', end: 'top 30%', scrub: true },
            },
          );
        });
      });
      limpar.push(() => mm.revert());

      $$('.scard').forEach((cartao) => {
        const alvo = cartao.querySelector('.media img, .badge-grid');
        if (alvo)
          gsap.from(alvo, {
            scale: 1.15,
            ease: 'none',
            scrollTrigger: { trigger: cartao, start: 'top bottom', end: 'top 20%', scrub: true },
          });
      });

      const fantasma = $('.ghost-word');
      if (fantasma)
        gsap.fromTo(
          fantasma,
          { x: 0 },
          {
            x: () => -Math.max(0, fantasma.scrollWidth - fantasma.clientWidth * 0.6) * 0.3,
            ease: 'none',
            scrollTrigger: {
              trigger: fantasma,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      gsap.from('.conds .product', {
        rotate: -12,
        y: 60,
        ease: 'none',
        scrollTrigger: { trigger: '.conds', start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.from('.pill', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.025,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#pills', start: 'top 88%', once: true },
      });

      $$('.h2, .final2 h2').forEach((h) =>
        gsap.from(h, {
          y: 50,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        }),
      );
      ScrollTrigger.batch('.faq2 summary, .sec-head > p, .final2 p, .final2 .trust', {
        start: 'top 92%',
        once: true,
        onEnter: (els) =>
          gsap.from(els, { y: 30, opacity: 0, duration: 1, stagger: 0.06, ease: 'power3.out' }),
      });
      gsap.from('#bigCta', {
        scale: 0,
        rotate: -90,
        duration: 1.6,
        ease: 'elastic.out(1,0.6)',
        scrollTrigger: { trigger: '.final2', start: 'top 70%', once: true },
      });
    }, raiz);

    /* ================= LUZ QUE SEGUE O CURSOR ================= */
    ouvir(
      raiz,
      'pointermove',
      (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>('.spot');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      },
      { passive: true },
    );

    // "Como funciona": o trilho de etapas não prende a rolagem da página. Os cartões andam pelas
    // setas, pelo dedo (arrastar de lado) ou pelo trackpad (gesto horizontal).
    //
    // O trilho NÃO usa a rolagem do navegador: anda por transform. A rolagem nativa com
    // scroll-snap no Safari do iPhone parava no meio, passava das pontas e se perdia com cliques
    // rápidos. Com transform, a posição é sempre a etapa guardada em `indice`, e nada a contesta.
    const trilho = $('#track');
    if (trilho) {
      const voltar = $<HTMLButtonElement>('#trackPrev');
      const avancar = $<HTMLButtonElement>('#trackNext');
      const passoAtual = $('#stepNow');
      const barra = $('#bar');
      const passos = $$('.step', trilho);
      let indice = 0;

      // Quanto o conteúdo passa da largura do trilho (os cartões mais o recuo da direita).
      const limite = () => {
        const fimDoUltimo = passos.length
          ? passos[passos.length - 1].offsetLeft + passos[passos.length - 1].offsetWidth
          : 0;
        const recuo = parseFloat(getComputedStyle(trilho).paddingRight) || 0;
        return Math.max(0, fimDoUltimo + recuo - trilho.clientWidth);
      };
      const posicaoDe = (i: number) => {
        const p = passos[i];
        return p && passos[0] ? clamp(p.offsetLeft - passos[0].offsetLeft, 0, limite()) : 0;
      };
      // Última etapa que ainda muda a posição: as do fim podem caber todas na tela de uma vez.
      const ultimo = () => {
        const max = limite();
        const i = passos.findIndex((_, k) => posicaoDe(k) >= max - 1);
        return i < 0 ? passos.length - 1 : i;
      };
      const pintar = (desloc: number, animado: boolean) => {
        trilho.style.transition = animado && !reduzir ? 'transform 0.45s var(--ease)' : 'none';
        trilho.style.transform = `translate3d(${-desloc}px,0,0)`;
      };
      const ir = (i: number, animado = true) => {
        const fim = ultimo();
        indice = clamp(i, 0, fim);
        pintar(posicaoDe(indice), animado);
        const max = limite();
        const prog = max > 0 ? posicaoDe(indice) / max : 0;
        if (barra) barra.style.transform = `scaleX(${Math.max(prog, 1 / passos.length)})`;
        // No fim, a contagem mostra a última etapa, mesmo quando ela entrou junto com outras.
        const mostrado = indice >= fim ? passos.length : indice + 1;
        if (passoAtual) passoAtual.textContent = String(mostrado).padStart(2, '0');
        if (voltar) voltar.disabled = indice <= 0;
        if (avancar) avancar.disabled = indice >= fim;
      };

      if (voltar) ouvir(voltar, 'click', () => ir(indice - 1));
      if (avancar) ouvir(avancar, 'click', () => ir(indice + 1));
      ouvir(window, 'resize', () => ir(indice, false));

      // Dedo: segue o arraste de lado e, ao soltar, vai para a etapa vizinha (ou volta).
      // Arraste mais vertical que horizontal é rolagem da página e fica com o navegador.
      let x0 = 0;
      let y0 = 0;
      let dx = 0;
      let eixo: '' | 'x' | 'y' = '';
      ouvir(
        trilho,
        'touchstart',
        (e: TouchEvent) => {
          const t = e.touches[0];
          if (!t) return;
          x0 = t.clientX;
          y0 = t.clientY;
          dx = 0;
          eixo = '';
        },
        { passive: true },
      );
      ouvir(
        trilho,
        'touchmove',
        (e: TouchEvent) => {
          const t = e.touches[0];
          if (!t) return;
          const mx = t.clientX - x0;
          const my = t.clientY - y0;
          if (!eixo && Math.abs(mx) + Math.abs(my) > 8) {
            eixo = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
          }
          if (eixo !== 'x') return;
          e.preventDefault();
          dx = mx;
          // Nas pontas, o arraste resiste (anda um terço) em vez de passar do limite.
          const max = limite();
          let d = posicaoDe(indice) - dx;
          if (d < 0) d /= 3;
          else if (d > max) d = max + (d - max) / 3;
          pintar(d, false);
        },
        { passive: false },
      );
      ouvir(trilho, 'touchend', () => {
        if (eixo !== 'x') return;
        const minimo = Math.min(60, (passos[0]?.offsetWidth ?? 300) * 0.2);
        ir(dx < -minimo ? indice + 1 : dx > minimo ? indice - 1 : indice);
        eixo = '';
      });

      // Trackpad: um gesto horizontal anda uma etapa; a pausa evita pular várias de uma vez.
      let pausa = 0;
      ouvir(
        trilho,
        'wheel',
        (e: WheelEvent) => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
          e.preventDefault();
          const agora = performance.now();
          if (agora < pausa) return;
          pausa = agora + 450;
          ir(indice + (e.deltaX > 0 ? 1 : -1));
        },
        { passive: false },
      );

      ir(0, false);
    }

    const atualizar = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(atualizar);
    ouvir(window, 'load', atualizar);

    return () => {
      cancelAnimationFrame(raf);
      limpar.forEach((f) => f());
      ctx.revert();
      gsap.ticker.remove(tickLenis);
      lenis?.destroy();
    };

    /* ---------------------------------------------------------------------------------- */

    function iniciarParticulas(dados: HTMLElement, paineis: HTMLElement[], pontos: HTMLElement[]) {
      const cv = $<HTMLCanvasElement>('#dots', dados);
      const g = cv?.getContext('2d');
      if (!cv || !g) return;

      // next/font troca o nome da família; o canvas precisa do nome real.
      const estilo = getComputedStyle(document.documentElement);
      const familia = estilo.getPropertyValue('--font-outfit').trim() || 'system-ui';
      const mono = estilo.getPropertyValue('--font-jetbrains-mono').trim() || 'monospace';

      const N = 8000;
      const CORES = ['#EA5429', '#E8B44A', '#4E9E6A', '#4A80E5', '#F5F2ED'];
      const cor = new Uint8Array(N);
      const atraso = new Float32Array(N);
      const arco = new Float32Array(N);
      const fase = new Float32Array(N);
      const vel = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const r = Math.random();
        cor[i] = r < 0.84 ? 0 : r < 0.9 ? 1 : r < 0.94 ? 2 : r < 0.97 ? 3 : 4;
        atraso[i] = Math.random();
        arco[i] = (Math.random() - 0.5) * 140;
        fase[i] = Math.random() * 6.28;
        vel[i] = 0.4 + Math.random() * 1.2;
      }
      const lotes = CORES.map((_, c) => {
        const a: number[] = [];
        for (let i = 0; i < N; i++) if (cor[i] === c) a.push(i);
        return a;
      });
      const T = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 2));
      let W = 0,
        H = 0,
        dpr = 1,
        cx = 0,
        cy = 0,
        R = 0,
        mob = false,
        tl0 = 0,
        tl1 = 0,
        tam = 1.7;

      const espalhar = (A: Float32Array) => {
        for (let i = 0; i < N; i++) {
          A[i * 2] = Math.random() * W;
          A[i * 2 + 1] = Math.random() * H;
        }
      };
      const coracao = (A: Float32Array) => {
        let i = 0;
        while (i < N) {
          const x = (Math.random() * 2 - 1) * 1.25;
          const y = Math.random() * 2.6 - 1.25;
          const q = x * x + y * y - 1;
          if (q * q * q - x * x * y * y * y <= 0) {
            A[i * 2] = cx + x * R * 0.82;
            A[i * 2 + 1] = cy - (y - 0.15) * R * 0.82;
            i++;
          }
        }
      };
      const estados = (A: Float32Array) => {
        const colunas = 7;
        const linhas = [7, 7, 6, 6];
        const larg = mob ? W * 0.86 : R * 2.7;
        const celula = larg / colunas;
        const raio = celula * 0.36;
        const centros: Array<[number, number]> = [];
        linhas.forEach((n, r) => {
          for (let c = 0; c < n; c++)
            centros.push([
              cx - (n * celula) / 2 + celula * (c + 0.5),
              cy - (linhas.length * celula) / 2 + celula * (r + 0.5),
            ]);
        });
        for (let i = 0; i < N; i++) {
          const [x, y] = centros[i % 26];
          const a = Math.random() * 6.283;
          const d = Math.sqrt(Math.random()) * raio;
          A[i * 2] = x + Math.cos(a) * d;
          A[i * 2 + 1] = y + Math.sin(a) * d;
        }
      };
      const linhaDoTempo = (A: Float32Array) => {
        tl0 = mob ? W * 0.08 : Math.max(cx - R * 1.45, W * 0.44);
        tl1 = mob ? W * 0.92 : Math.min(cx + R * 1.45, W * 0.93);
        for (let i = 0; i < N; i++) {
          const t = Math.random();
          const gs = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
          A[i * 2] = tl0 + t * (tl1 - tl0);
          A[i * 2 + 1] = cy + Math.sin(t * Math.PI * 3 + 0.6) * R * 0.16 + gs * R * 0.12;
        }
      };
      const texto = (A: Float32Array) => {
        const oc = document.createElement('canvas');
        oc.width = Math.ceil(W);
        oc.height = Math.ceil(H);
        const o = oc.getContext('2d');
        if (!o || !oc.width || !oc.height) return;
        const fs = mob ? W * 0.5 : R * 1.55;
        o.font = `800 ${fs}px ${familia}, "Avenir Next", system-ui, sans-serif`;
        o.textAlign = 'center';
        o.textBaseline = 'middle';
        o.fillStyle = '#000';
        o.fillText('be.', cx, cy + fs * 0.04);
        const img = o.getImageData(0, 0, oc.width, oc.height).data;
        const pts: number[] = [];
        const passo = 2;
        for (let y = 0; y < oc.height; y += passo)
          for (let x = 0; x < oc.width; x += passo)
            if (img[(y * oc.width + x) * 4 + 3] > 128) pts.push(x, y);
        const m = pts.length / 2;
        if (!m) return;
        for (let i = 0; i < N; i++) {
          const k = Math.floor(Math.random() * m);
          A[i * 2] = pts[k * 2] + Math.random() * passo;
          A[i * 2 + 1] = pts[k * 2 + 1] + Math.random() * passo;
        }
      };
      const diagramar = () => {
        W = cv.clientWidth;
        H = cv.clientHeight;
        mob = W < 768;
        dpr = Math.min(mob ? 1.5 : 2, window.devicePixelRatio || 1);
        cv.width = W * dpr;
        cv.height = H * dpr;
        cx = mob ? W / 2 : W * 0.66;
        cy = mob ? H * 0.36 : H * 0.5;
        R = mob ? Math.min(W * 0.42, H * 0.22) : Math.min(W * 0.27, H * 0.34);
        tam = mob ? 1.5 : 1.8;
        espalhar(T[0]);
        coracao(T[1]);
        estados(T[2]);
        linhaDoTempo(T[3]);
        texto(T[4]);
      };
      diagramar();
      document.fonts?.ready.then(() => texto(T[4]));

      let rt: ReturnType<typeof setTimeout> | undefined;
      let ultW = W,
        ultH = H;
      ouvir(window, 'resize', () => {
        clearTimeout(rt);
        rt = setTimeout(() => {
          // No celular a barra do navegador muda a altura ao rolar: só refaz se a tela mudou de verdade.
          if (cv.clientWidth === ultW && Math.abs(cv.clientHeight - ultH) < 160) return;
          ultW = cv.clientWidth;
          ultH = cv.clientHeight;
          diagramar();
        }, 150);
      });
      limpar.push(() => clearTimeout(rt));

      // Cada estado tem um trecho "parado" para leitura.
      const pausas = [
        [0, 0.06],
        [0.2, 0.32],
        [0.44, 0.56],
        [0.68, 0.8],
        [0.92, 1],
      ];
      let prog = 0;
      let suave = 0;
      const estadoEm = (p: number): [number, number, number] => {
        for (let k = 0; k < pausas.length; k++) {
          if (p <= pausas[k][1]) {
            if (p >= pausas[k][0] || k === 0) return [k, k, 0];
            const b = pausas[k - 1][1];
            return [k - 1, k, (p - b) / (pausas[k][0] - b)];
          }
        }
        return [4, 4, 0];
      };
      ScrollTrigger.create({
        trigger: dados,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          prog = s.progress;
        },
      });

      // Índice clicável: leva direto ao trecho "parado" de cada número.
      const indice = $$<HTMLButtonElement>('.data-index button', dados);
      indice.forEach((botao) =>
        ouvir(botao, 'click', () => {
          const k = Number(botao.dataset.k);
          const meio = (pausas[k][0] + pausas[k][1]) / 2;
          const y =
            dados.getBoundingClientRect().top +
            window.scrollY +
            meio * (dados.offsetHeight - window.innerHeight);
          if (lenis) lenis.scrollTo(y, { duration: 1.4 });
          else window.scrollTo({ top: y, behavior: 'smooth' });
        }),
      );

      let mx = -9999,
        my = -9999,
        visivel = false,
        atual = -1;
      const longe = () => {
        mx = my = -9999;
      };
      ouvir(dados, 'pointermove', (e: PointerEvent) => {
        const r = cv.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
      });
      ouvir(dados, 'pointerleave', longe);
      ouvir(dados, 'pointercancel', longe);
      // No celular o dedo afasta os pontos, como o mouse no computador.
      const toque = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!t) return;
        const r = cv.getBoundingClientRect();
        mx = t.clientX - r.left;
        my = t.clientY - r.top;
      };
      let soltar: ReturnType<typeof setTimeout> | undefined;
      ouvir(
        dados,
        'touchstart',
        (e: TouchEvent) => {
          clearTimeout(soltar);
          toque(e);
        },
        { passive: true },
      );
      ouvir(dados, 'touchmove', toque, { passive: true });
      ouvir(
        dados,
        'touchend',
        () => {
          soltar = setTimeout(longe, 350);
        },
        { passive: true },
      );
      ouvir(dados, 'touchcancel', longe, { passive: true });
      limpar.push(() => clearTimeout(soltar));
      if (!fino) {
        const k0 = $('.panel.intro .k', dados);
        if (k0) k0.textContent = 'Role para ver · toque nos pontos';
      }
      const io = new IntersectionObserver(
        ([en]) => {
          visivel = en.isIntersecting;
        },
        { rootMargin: '100px' },
      );
      io.observe(dados);
      limpar.push(() => io.disconnect());

      const suavizar = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const contadores = $$('[data-to]', dados);
      const etapa = $('#dataStep', dados);
      const mostrarPainel = (k: number) => {
        if (k === atual) return;
        atual = k;
        paineis.forEach((p, i) => p.classList.toggle('on', i === k));
        pontos.forEach((d, i) => d.classList.toggle('on', i === k));
        indice.forEach((b) => b.classList.toggle('on', Number(b.dataset.k) === k));
        if (etapa) etapa.textContent = `0${k} / 04`;
      };

      const RR = fino ? 110 : 130;
      const desenhar = (tempo: number) => {
        raf = requestAnimationFrame(desenhar);
        if (!visivel) return;
        suave += (prog - suave) * 0.12;
        const [a, b, t] = estadoEm(suave);
        mostrarPainel(t < 0.5 ? a : b);
        contadores.forEach((el, i) => {
          const k = i + 1;
          const ate = Number(el.dataset.to);
          let v = 0;
          if (b === k && a < k) v = ate * suavizar(clamp(t * 1.25, 0, 1));
          else if (a >= k) v = ate;
          el.textContent = Math.round(v).toLocaleString('pt-BR');
        });
        const A = T[a];
        const B = T[b];
        // No celular o mesmo balanço ocupa uma fração maior da tela: mais lento e mais curto.
        const tm = tempo * (mob ? 0.0006 : 0.001);
        const bal = (a === 0 && b === 0 ? 18 : 5.5) * (mob ? 0.6 : 1);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        // Régua dos anos.
        const w3 = a === 3 && b === 3 ? 1 : b === 3 ? t : a === 3 ? 1 - t : 0;
        if (w3 > 0.01) {
          g.globalAlpha = w3;
          g.strokeStyle = 'rgba(245,242,237,.35)';
          g.fillStyle = 'rgba(245,242,237,.6)';
          g.font = `11px ${mono}, ui-monospace, Menlo, monospace`;
          g.textAlign = 'center';
          const yb = cy + R * 0.55;
          g.beginPath();
          g.moveTo(tl0, yb);
          g.lineTo(tl1, yb);
          g.stroke();
          for (let ano = 0; ano <= 24; ano++) {
            const x = tl0 + (ano / 24) * (tl1 - tl0);
            const grande = ano % 6 === 0;
            g.beginPath();
            g.moveTo(x, yb);
            g.lineTo(x, yb + (grande ? 10 : 5));
            g.stroke();
            if (grande && !(mob && ano % 12 !== 0)) g.fillText(String(2002 + ano), x, yb + 26);
          }
          g.globalAlpha = 1;
        }
        for (let c = 0; c < lotes.length; c++) {
          g.fillStyle = CORES[c];
          const lote = lotes[c];
          for (let j = 0; j < lote.length; j++) {
            const i = lote[j];
            const i2 = i * 2;
            let x: number, y: number;
            if (a === b) {
              x = A[i2];
              y = A[i2 + 1];
            } else {
              const l = suavizar(clamp((t - atraso[i] * 0.35) / 0.65, 0, 1));
              x = A[i2] + (B[i2] - A[i2]) * l;
              y = A[i2 + 1] + (B[i2 + 1] - A[i2 + 1]) * l + Math.sin(l * Math.PI) * arco[i];
            }
            x += Math.sin(tm * vel[i] + fase[i]) * bal;
            y += Math.cos(tm * vel[i] * 0.8 + fase[i]) * bal;
            const dx = x - mx;
            const dy = y - my;
            const d2 = dx * dx + dy * dy;
            if (d2 < RR * RR) {
              const d = Math.sqrt(d2) || 1;
              const f = ((RR - d) / RR) * 34;
              x += (dx / d) * f;
              y += (dy / d) * f;
            }
            g.fillRect(x, y, tam, tam);
          }
        }
      };
      raf = requestAnimationFrame(desenhar);
    }
  }, [raizId]);

  return null;
}
