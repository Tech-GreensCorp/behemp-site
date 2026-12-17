'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { Rodape, Topo } from '../_novas/topo';
import { Seta } from '../_novas/icones';
import {
  CATEGORIAS_HISTORIAS,
  HISTORIAS,
  type Historia,
  linkWhatsApp,
  semAcento,
} from '../_novas/dados';

const BUSCA_ICONE = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const TEXTO_COMPARTILHAR =
  'Olá! Sou paciente da Be4Hope e gostaria de compartilhar a minha história.';

export function HistoriasNova() {
  const [filtro, setFiltro] = useState<string>('todas');
  const [termo, setTermo] = useState('');
  const [aberta, setAberta] = useState<Historia | null>(null);
  const janela = useRef<HTMLDialogElement>(null);

  const lista = useMemo(() => {
    const t = semAcento(termo.trim());
    return HISTORIAS.filter((h) => {
      const okCat = filtro === 'todas' || h.categoria === filtro;
      const okBusca =
        !t || semAcento(`${h.nome} ${h.condicao} ${h.depoimento} ${h.categoriaNome}`).includes(t);
      return okCat && okBusca;
    });
  }, [filtro, termo]);

  const [destaque, ...resto] = lista;
  const semFiltro = filtro === 'todas' && !termo.trim();

  function abrir(h: Historia) {
    setAberta(h);
    janela.current?.showModal();
  }

  function limpar() {
    setFiltro('todas');
    setTermo('');
  }

  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo atual="historias" />
        <main className="largura conteudo">
          <section className="hero">
            <div>
              <span className="selo">Histórias reais</span>
              <h1>
                Histórias que <em>importam.</em>
              </h1>
              <p>
                Conheça jornadas de pacientes acolhidos pela Be4Hope no tratamento com a Medicina
                Endocanabinoide.
              </p>
            </div>
          </section>

          <section className="lado-filtros">
            <div className="filtros" role="group" aria-label="Filtrar por condição">
              {CATEGORIAS_HISTORIAS.map((c) => {
                const n =
                  c.id === 'todas'
                    ? HISTORIAS.length
                    : HISTORIAS.filter((h) => h.categoria === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={c.id === filtro}
                    onClick={() => setFiltro(c.id)}
                  >
                    {c.nome}
                    <small>{n}</small>
                  </button>
                );
              })}
            </div>
            <label className="busca-mini">
              {BUSCA_ICONE}
              <input
                type="search"
                placeholder="Buscar por nome ou condição"
                aria-label="Buscar história"
                value={termo}
                onChange={(e) => setTermo(e.target.value)}
              />
            </label>
          </section>

          {destaque ? (
            <>
              <article key={destaque.id} className="destaque trocando" aria-live="polite">
                <div className="destaque-aspas" aria-hidden="true">
                  <span>“</span>
                  <b>{destaque.categoriaNome}</b>
                </div>
                <div className="destaque-texto">
                  <span className="rotulo">Em destaque · {destaque.categoriaNome}</span>
                  <p className="citacao">“{destaque.depoimento}”</p>
                  <div className="pessoa">
                    <span className="avatar">{destaque.nome[0]}</span>
                    <div>
                      <b>{destaque.nome}</b>
                      <div>
                        {destaque.condicao} · {destaque.tempo}
                      </div>
                    </div>
                  </div>
                  <button className="link-forte" type="button" onClick={() => abrir(destaque)}>
                    Ler a história completa →
                  </button>
                </div>
              </article>

              <section className="grade" aria-label="Outras histórias">
                {resto.map((h) => (
                  <button key={h.id} className="cartao" type="button" onClick={() => abrir(h)}>
                    <span className="etiqueta">{h.categoriaNome}</span>
                    <p>“{h.destaque.charAt(0).toUpperCase() + h.destaque.slice(1)}”</p>
                    <span className="quem">
                      <b>{h.nome}</b> · {h.relatoPor ?? h.condicao} ·{' '}
                      {h.tempo.replace(' de tratamento', '')}
                    </span>
                    <span className="ler">Ler a história →</span>
                  </button>
                ))}
                {semFiltro && (
                  <a
                    className="cartao conte"
                    href={linkWhatsApp(TEXTO_COMPARTILHAR)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="etiqueta">Sua vez</span>
                    <b>Também quer contar a sua história?</b>
                    <p style={{ color: 'var(--muted)', fontSize: 15 }}>
                      Só publicamos com a sua autorização.
                    </p>
                    <span className="ler">Contar pelo WhatsApp →</span>
                  </a>
                )}
              </section>
            </>
          ) : (
            <div className="vazio">
              <p style={{ fontSize: 17 }}>Nenhuma história encontrada para essa busca.</p>
              <button
                className="botao claro"
                type="button"
                onClick={limpar}
                style={{ marginTop: 16, border: '1px solid var(--line)' }}
              >
                Ver todas as histórias
              </button>
            </div>
          )}

          <section className="convite">
            <div>
              <h2>
                A Medicina Endocanabinoide é <em>indicada</em> para o seu caso?
              </h2>
              <p>
                Comece pela triagem gratuita. Uma pessoa da equipe acompanha você em cada etapa.
              </p>
            </div>
            <Link className="botao grande" href="/nova-triagem">
              Iniciar triagem gratuita <Seta />
            </Link>
          </section>
        </main>
        <Rodape />

        <dialog
          ref={janela}
          className="janela larga"
          aria-labelledby="jh-nome"
          onClick={(e) => e.target === e.currentTarget && janela.current?.close()}
          onClose={() => setAberta(null)}
        >
          {aberta && (
            <>
              <button
                className="janela-fechar"
                type="button"
                aria-label="Fechar"
                onClick={() => janela.current?.close()}
              >
                ×
              </button>
              <div className="janela-corpo">
                <span className="rotulo">
                  {aberta.categoriaNome} · {aberta.tempo}
                </span>
                <div className="jh-cabeca">
                  <span className="avatar">{aberta.nome[0]}</span>
                  <div>
                    <h2 id="jh-nome" style={{ fontSize: 26 }}>
                      {aberta.nome}
                    </h2>
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                      {aberta.condicao} · {aberta.relatoPor ?? `${aberta.idade} anos`}
                    </div>
                  </div>
                </div>
                <p className="jh-depo">“{aberta.depoimento}”</p>
                <div className="jh-etapas">
                  <div>
                    <b className="rotulo">01 · Antes</b>
                    <p>{aberta.antes}</p>
                  </div>
                  <div>
                    <b className="rotulo">02 · Acolhimento</b>
                    <p>{aberta.acolhimento}</p>
                  </div>
                  <div>
                    <b className="rotulo">03 · Hoje</b>
                    <p>{aberta.hoje}</p>
                  </div>
                </div>
                <p className="jh-aviso">
                  Relato compartilhado com autorização. Resultados variam de pessoa para pessoa e
                  dependem de avaliação médica.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Link className="botao" href="/nova-triagem">
                    Iniciar minha triagem <Seta />
                  </Link>
                  <button
                    className="botao claro"
                    type="button"
                    onClick={() => janela.current?.close()}
                    style={{ border: '1px solid var(--line)' }}
                  >
                    Voltar às histórias
                  </button>
                </div>
              </div>
            </>
          )}
        </dialog>
      </div>
    </div>
  );
}
