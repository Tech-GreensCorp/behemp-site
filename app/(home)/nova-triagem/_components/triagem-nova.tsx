'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Check,
  ChevronLeft,
  CircleCheck,
  FileUp,
  Loader2,
  Lock,
  MessageCircle,
  Trash2,
  X,
} from 'lucide-react';
import { criarTriagem } from '@/app/(public)/_actions/triagem';
import { WHATSAPP_URL } from '../../_components/constantes';
import { NavDoLogin } from '../../novo-entrar/_components/nav-do-login';
import { ETAPAS, type Campo } from './etapas';
import { aplicarMascara, atributosDoCampo, campoVisivel, validarEtapa } from './regras';

/**
 * Nova triagem (prévia em `/nova-triagem`). A triagem oficial (`/triagem`) não foi alterada.
 *
 * Mesmos campos e mesmo envio (`criarTriagem`) da oficial; muda a experiência:
 * etapas mais curtas, barra de progresso, máscaras e CEP automático, botões grandes de escolha,
 * "guardar meu progresso neste aparelho" (opcional) e uma tela final com os próximos passos.
 */

const CHAVE_RASCUNHO = 'be4hope:triagem-rascunho';
const VALIDADE_RASCUNHO_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const LIMITE_ARQUIVO = 10 * 1024 * 1024; // 10 MB

type Rascunho = {
  v: 1;
  salvoEm: number;
  etapa: number;
  dados: Record<string, string>;
  marcados: Record<string, string[]>;
};

/** Lido uma vez por carregamento: o que já estava guardado quando a tela abriu. */
let rascunhoInicial: Rascunho | null | undefined;
function rascunhoDaAbertura(): Rascunho | null {
  if (rascunhoInicial === undefined) rascunhoInicial = lerRascunho();
  return rascunhoInicial;
}
const semAssinatura = () => () => {};

function lerRascunho(): Rascunho | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE_RASCUNHO);
    if (!bruto) return null;
    const r = JSON.parse(bruto) as Rascunho;
    if (r.v !== 1 || Date.now() - r.salvoEm > VALIDADE_RASCUNHO_MS) {
      window.localStorage.removeItem(CHAVE_RASCUNHO);
      return null;
    }
    return r;
  } catch {
    return null;
  }
}

function apagarRascunho() {
  try {
    window.localStorage.removeItem(CHAVE_RASCUNHO);
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}

/** Fundo da tela: degradê creme/pêssego com logos "be." clarinhas (mesmo do novo login). */
function Fundo() {
  return (
    <div className="lg-fundo" aria-hidden="true">
      <div className="lg-mesh">
        <i />
        <i />
        <i />
      </div>
      <div className="lg-marcas">
        {Array.from({ length: 22 }, (_, i) => (
          <span key={i}>be.</span>
        ))}
      </div>
    </div>
  );
}

export function TriagemNova() {
  const [etapa, setEtapa] = useState(0);
  const [dados, setDados] = useState<Record<string, string>>({});
  const [marcados, setMarcados] = useState<Record<string, string[]>>({});
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [avisoGeral, setAvisoGeral] = useState('');
  const [avisoCep, setAvisoCep] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [guardar, setGuardar] = useState(false);
  // Ao abrir: oferece continuar uma triagem guardada neste aparelho (no servidor, nada).
  const rascunhoGuardado = useSyncExternalStore(semAssinatura, rascunhoDaAbertura, () => null);
  const [rascunhoResolvido, setRascunhoResolvido] = useState(false);
  const rascunhoAchado = rascunhoResolvido ? null : rascunhoGuardado;
  const cartaoRef = useRef<HTMLDivElement>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);
  const rolagemRef = useRef<HTMLDivElement>(null);

  const total = ETAPAS.length;
  const atual = ETAPAS[etapa];
  const ultima = etapa === total - 1;
  const minutosRestantes = ETAPAS.slice(etapa).reduce((s, e) => s + e.minutos, 0);

  // Nova etapa começa do topo da área de perguntas.
  useEffect(() => {
    rolagemRef.current?.scrollTo({ top: 0 });
  }, [etapa]);

  // Guarda o progresso (só se a pessoa ligou a opção). O arquivo anexado nunca é guardado.
  useEffect(() => {
    if (!guardar || enviado) return;
    try {
      const r: Rascunho = { v: 1, salvoEm: Date.now(), etapa, dados, marcados };
      window.localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(r));
    } catch {
      /* navegador sem armazenamento: segue sem guardar */
    }
  }, [guardar, enviado, etapa, dados, marcados]);

  function continuarRascunho() {
    if (!rascunhoAchado) return;
    setDados(rascunhoAchado.dados);
    setMarcados(rascunhoAchado.marcados);
    setEtapa(Math.min(rascunhoAchado.etapa, total - 1));
    setGuardar(true);
    setRascunhoResolvido(true);
  }

  function descartarRascunho() {
    apagarRascunho();
    setRascunhoResolvido(true);
  }

  function alternarGuardar(ligar: boolean) {
    setGuardar(ligar);
    if (!ligar) apagarRascunho();
  }

  function subirParaOCartao() {
    const el = cartaoRef.current;
    if (!el) return;
    const topo = el.getBoundingClientRect().top + window.scrollY - 96;
    if (window.scrollY > topo) window.scrollTo({ top: topo, behavior: 'smooth' });
  }

  async function buscarCep(cep: string) {
    const n = cep.replace(/\D/g, '');
    if (n.length !== 8) return;
    setAvisoCep('Buscando endereço…');
    try {
      const resp = await fetch(`https://viacep.com.br/ws/${n}/json/`);
      const d = (await resp.json()) as {
        erro?: boolean;
        uf?: string;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
      };
      if (!resp.ok || d.erro) {
        setAvisoCep('CEP não encontrado. Preencha o endereço à mão.');
        return;
      }
      const endereco = [d.logradouro, d.bairro, d.localidade].filter(Boolean).join(', ');
      setDados((p) => ({ ...p, estado: d.uf || p.estado || '', endereco: endereco || p.endereco }));
      setErros((p) => ({ ...p, estado: '', endereco: '' }));
      setAvisoCep('Endereço encontrado. Complete com número e complemento.');
    } catch {
      setAvisoCep('Não deu para buscar o CEP agora. Preencha o endereço à mão.');
    }
  }

  function mudar(id: string, valor: string) {
    const v = aplicarMascara(id, valor);
    setDados((p) => ({ ...p, [id]: v }));
    if (erros[id]) setErros((p) => ({ ...p, [id]: '' }));
    if (id === 'cep') {
      setAvisoCep('');
      if (v.replace(/\D/g, '').length === 8) void buscarCep(v);
    }
  }

  function escolher(id: string, valor: string) {
    setDados((p) => ({ ...p, [id]: valor }));
    if (erros[id]) setErros((p) => ({ ...p, [id]: '' }));
  }

  function marcar(id: string, opcao: string) {
    setMarcados((p) => {
      const lista = p[id] ?? [];
      return {
        ...p,
        [id]: lista.includes(opcao) ? lista.filter((o) => o !== opcao) : [...lista, opcao],
      };
    });
    if (erros[id]) setErros((p) => ({ ...p, [id]: '' }));
  }

  function escolherArquivo(f: File | null) {
    if (f && f.size > LIMITE_ARQUIVO) {
      setErros((p) => ({ ...p, relatorio_medico: 'O arquivo passa de 10 MB. Envie um menor.' }));
      return;
    }
    setArquivo(f);
    setErros((p) => ({ ...p, relatorio_medico: '' }));
  }

  function validar(): boolean {
    const e = validarEtapa(atual, dados, marcados, arquivo);
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) {
      setAvisoGeral('Confira os campos marcados em vermelho.');
      document.getElementById(`tr-${primeiro}`)?.focus({ preventScroll: true });
      document
        .getElementById(`tr-grupo-${primeiro}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    setAvisoGeral('');
    return true;
  }

  function avancar() {
    if (!validar()) return;
    setEtapa((s) => Math.min(s + 1, total - 1));
    subirParaOCartao();
  }

  function voltar() {
    setErros({});
    setAvisoGeral('');
    setEtapa((s) => Math.max(s - 1, 0));
    subirParaOCartao();
  }

  async function enviar() {
    if (!validar() || enviando) return;
    setEnviando(true);
    setAvisoGeral('');
    try {
      const completos: Record<string, unknown> = { ...dados };
      for (const [chave, lista] of Object.entries(marcados)) completos[chave] = lista.join(', ');
      if (arquivo) {
        completos.relatorio_medico_arquivo = await new Promise<string>((ok, falha) => {
          const leitor = new FileReader();
          leitor.onload = () => ok(leitor.result as string);
          leitor.onerror = () => falha(leitor.error ?? new Error('Falha ao ler o arquivo'));
          leitor.readAsDataURL(arquivo);
        });
        completos.relatorio_medico_nome = arquivo.name;
      }
      const r = await criarTriagem({
        dados: completos,
        nomeContato: dados.nome_paciente || undefined,
        emailContato: dados.email || undefined,
        telefoneContato: dados.telefone || undefined,
      });
      if (r.sucesso) {
        apagarRascunho();
        setEnviado(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setAvisoGeral(r.erro || 'Não foi possível enviar a triagem. Tente de novo.');
      }
    } catch {
      setAvisoGeral('Não foi possível enviar. Verifique sua conexão e tente de novo.');
    } finally {
      setEnviando(false);
    }
  }

  function recomecar() {
    setEtapa(0);
    setDados({});
    setMarcados({});
    setArquivo(null);
    setErros({});
    setAvisoGeral('');
    setEnviado(false);
  }

  /* ── Um campo ── */
  function renderCampo(campo: Campo) {
    if (!campoVisivel(campo, dados)) return null;
    const erro = erros[campo.id];
    const idCampo = `tr-${campo.id}`;
    const idErro = `${idCampo}-erro`;
    const valor = dados[campo.id] ?? '';
    const comum = {
      id: idCampo,
      'aria-invalid': erro ? true : undefined,
      'aria-describedby': erro ? idErro : undefined,
    } as const;
    const rotulo = (
      <span className="tr-rotulo">
        {campo.label}
        {campo.obrigatorio ? (
          <b aria-hidden="true"> *</b>
        ) : (
          <em className="tr-opcional">opcional</em>
        )}
      </span>
    );

    let controle: React.ReactNode = null;
    if (campo.tipo === 'input' || campo.tipo === 'currency') {
      const attrs = atributosDoCampo(campo.id);
      controle = (
        <div className={campo.tipo === 'currency' ? 'tr-moeda' : undefined}>
          {campo.tipo === 'currency' && <span aria-hidden="true">R$</span>}
          <input
            {...comum}
            {...attrs}
            className="tr-campo"
            value={valor}
            placeholder={campo.tipo === 'currency' ? '0,00' : campo.placeholder}
            onChange={(e) => mudar(campo.id, e.target.value)}
          />
        </div>
      );
    } else if (campo.tipo === 'textarea') {
      controle = (
        <textarea
          {...comum}
          className="tr-campo tr-texto"
          rows={3}
          value={valor}
          placeholder={campo.placeholder}
          onChange={(e) => mudar(campo.id, e.target.value)}
        />
      );
    } else if (campo.tipo === 'select') {
      controle = (
        <select
          {...comum}
          className="tr-campo tr-select"
          value={valor}
          onChange={(e) => escolher(campo.id, e.target.value)}
        >
          <option value="">Selecione…</option>
          {campo.opcoes?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    } else if (campo.tipo === 'radio' || campo.tipo === 'checkbox-group') {
      const multiplo = campo.tipo === 'checkbox-group';
      const lista = marcados[campo.id] ?? [];
      const poucas = (campo.opcoes?.length ?? 0) <= 4;
      controle = (
        <div
          id={idCampo}
          tabIndex={-1}
          role={multiplo ? 'group' : 'radiogroup'}
          aria-label={campo.label}
          aria-describedby={erro ? idErro : undefined}
          className={poucas ? 'tr-opcoes tr-opcoes-linha' : 'tr-opcoes'}
        >
          {campo.opcoes?.map((o) => {
            const ativo = multiplo ? lista.includes(o) : valor === o;
            return (
              <button
                key={o}
                type="button"
                role={multiplo ? 'checkbox' : 'radio'}
                aria-checked={ativo}
                className={ativo ? 'tr-opcao ativo' : 'tr-opcao'}
                onClick={() => (multiplo ? marcar(campo.id, o) : escolher(campo.id, o))}
              >
                <span className="tr-marca" aria-hidden="true">
                  {ativo && <Check size={14} strokeWidth={3} />}
                </span>
                {o}
              </button>
            );
          })}
        </div>
      );
    } else if (campo.tipo === 'file') {
      controle = (
        <div>
          <input
            ref={arquivoRef}
            id={idCampo}
            type="file"
            className="tr-escondido"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={(e) => escolherArquivo(e.target.files?.[0] ?? null)}
          />
          {arquivo ? (
            <div className="tr-arquivo">
              <FileUp size={20} aria-hidden="true" />
              <span>{arquivo.name}</span>
              <button
                type="button"
                aria-label="Remover arquivo"
                onClick={() => {
                  escolherArquivo(null);
                  if (arquivoRef.current) arquivoRef.current.value = '';
                }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="tr-soltar"
              onClick={() => arquivoRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                escolherArquivo(e.dataTransfer.files?.[0] ?? null);
              }}
            >
              <FileUp size={22} aria-hidden="true" />
              <b>Anexar relatório ou receita</b>
              <span>PDF, foto ou documento · até 10 MB</span>
            </button>
          )}
        </div>
      );
    }

    const largura = campo.halfWidth ? 'tr-grupo metade' : 'tr-grupo';
    return (
      <div
        key={campo.id}
        id={`tr-grupo-${campo.id}`}
        className={erro ? `${largura} com-erro` : largura}
      >
        {campo.tipo === 'radio' || campo.tipo === 'checkbox-group' ? (
          <p className="tr-rotulo-linha">
            {rotulo}
            {campo.tipo === 'checkbox-group' && <small>pode marcar mais de uma</small>}
          </p>
        ) : (
          <label htmlFor={idCampo}>{rotulo}</label>
        )}
        {controle}
        {campo.id === 'cep' && avisoCep && (
          <p className="tr-dica" role="status">
            {avisoCep}
          </p>
        )}
        {erro && (
          <p id={idErro} className="tr-erro">
            {erro}
          </p>
        )}
      </div>
    );
  }

  /* ── Tela final ── */
  if (enviado) {
    return (
      <div className="nh tr">
        <Fundo />
        <NavDoLogin />
        <main className="tr-fim">
          <div className="tr-fim-cartao">
            <span className="tr-fim-icone" aria-hidden="true">
              <CircleCheck size={40} />
            </span>
            <span className="eyebrow">Triagem gratuita</span>
            <h1>
              Triagem <em className="acc">enviada!</em>
            </h1>
            <p className="tr-fim-texto">
              Obrigado por confiar na gente. Nossa equipe vai analisar suas respostas com cuidado.
            </p>
            <ol className="tr-proximos">
              <li>
                <b>Analisamos sua triagem</b>
                <span>Uma pessoa da equipe lê tudo o que você contou.</span>
              </li>
              <li>
                <b>Entramos em contato em até 48h</b>
                <span>Pelo WhatsApp ou e-mail que você informou.</span>
              </li>
              <li>
                <b>Próximo passo do cuidado</b>
                <span>Se indicado, agendamos sua consulta on-line com um médico parceiro.</span>
              </li>
            </ol>
            <div className="tr-fim-botoes">
              <a className="btn" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} aria-hidden="true" />
                Falar no WhatsApp
              </a>
              <Link className="tr-link" href="/nova-home">
                Voltar ao início
              </Link>
              <button type="button" className="tr-link" onClick={recomecar}>
                Enviar outra triagem
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ── Formulário ── */
  return (
    <div className="nh tr">
      <Fundo />
      <NavDoLogin />

      <main className="tr-grade">
        {/* Lado esquerdo: acolhimento e etapas */}
        <aside className="tr-lado">
          <span className="eyebrow">Triagem gratuita · sem compromisso</span>
          <h1>
            Vamos te <em className="acc">acolher.</em>
          </h1>
          <p className="tr-sub">
            Este é o primeiro passo para entender sua história e conectar você ao cuidado certo.
          </p>

          <ol className="tr-passos">
            {ETAPAS.map((e, i) => (
              <li
                key={e.id}
                className={i < etapa ? 'feito' : i === etapa ? 'agora' : undefined}
                aria-current={i === etapa ? 'step' : undefined}
              >
                <span className="tr-passo-n">
                  {i < etapa ? <Check size={14} strokeWidth={3} /> : i + 1}
                </span>
                <span>{e.titulo}</span>
              </li>
            ))}
          </ol>

          <p className="tr-lgpd">
            <Lock size={14} aria-hidden="true" />
            Suas informações são confidenciais e protegidas pela LGPD.
          </p>

          <label className="tr-guardar">
            <span>
              Guardar meu progresso neste aparelho
              <small>Se fechar a página, você volta de onde parou. Fica salvo por 7 dias.</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              aria-checked={guardar}
              checked={guardar}
              onChange={(e) => alternarGuardar(e.target.checked)}
            />
          </label>
          {guardar && (
            <button
              type="button"
              className="tr-apagar"
              onClick={() => {
                alternarGuardar(false);
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              Apagar o que ficou salvo neste aparelho
            </button>
          )}
        </aside>

        {/* Cartão do formulário */}
        <section className="tr-cartao" ref={cartaoRef} aria-labelledby="tr-titulo-etapa">
          <div
            className="tr-progresso"
            role="progressbar"
            aria-label="Progresso da triagem"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={etapa + 1}
          >
            <i style={{ width: `${((etapa + 1) / total) * 100}%` }} />
          </div>

          {rascunhoAchado && (
            <div className="tr-rascunho" role="status">
              <p>
                <b>Você tem uma triagem em andamento neste aparelho.</b> Quer continuar de onde
                parou?
              </p>
              <div>
                <button type="button" className="tr-botao-mini cheio" onClick={continuarRascunho}>
                  Continuar
                </button>
                <button type="button" className="tr-botao-mini" onClick={descartarRascunho}>
                  Começar do zero
                </button>
              </div>
            </div>
          )}

          <header className="tr-cabeca">
            <div className="tr-cabeca-linha">
              <span className="tr-etapa-n">
                Etapa {etapa + 1} de {total}
              </span>
              <span className="tr-tempo">
                {ultima ? 'Última etapa' : `Faltam cerca de ${minutosRestantes} min`}
              </span>
            </div>
            <h2 id="tr-titulo-etapa">{atual.titulo}</h2>
            <p>{atual.descricao}</p>
          </header>

          <form
            key={atual.id}
            className="tr-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (ultima) void enviar();
              else avancar();
            }}
          >
            {/* área que rola por dentro do cartão quando a etapa é longa (a página não rola) */}
            <div className="tr-rolagem" ref={rolagemRef}>
              <div className="tr-campos">{atual.campos.map(renderCampo)}</div>

              {avisoGeral && (
                <p className="tr-aviso-geral" role="alert">
                  {avisoGeral}
                </p>
              )}
            </div>

            <div className="tr-acoes">
              <button
                type="button"
                className="tr-voltar"
                onClick={voltar}
                disabled={etapa === 0 || enviando}
              >
                <ChevronLeft size={18} aria-hidden="true" />
                Voltar
              </button>
              <button type="submit" className="tr-continuar" disabled={enviando}>
                {enviando && <Loader2 size={18} className="lgf-gira" aria-hidden="true" />}
                {ultima ? 'Enviar triagem' : 'Continuar'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
