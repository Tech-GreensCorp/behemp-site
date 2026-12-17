'use client';

import Link from 'next/link';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { cadastrarLeadEbook } from './acoes';
import { type Ebook, mascaraTelefone, urlEbook } from './dados';
import { Icone, Seta } from './icones';
import { type Erros, validar } from './validacao';

const CHAVE = 'be4hope:lead-ebook';

type Lead = { nome: string; email: string; telefone: string };

function lerLead(): Lead | null {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
  } catch {
    return null;
  }
}
function guardarLead(l: Lead) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(l));
  } catch {
    /* sem armazenamento: só não lembra na próxima vez */
  }
}

function baixar(arquivo: string) {
  const a = document.createElement('a');
  a.href = urlEbook(arquivo);
  a.download = arquivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export type JanelaEbookRef = { pedir: (ebook: Ebook) => void };

/**
 * Cadastro para baixar ebook: o mesmo Leads de ebooks do painel (salvarLeadEbook).
 * Quem já se cadastrou nesta visita baixa direto.
 */
export const JanelaEbook = forwardRef<JanelaEbookRef>(function JanelaEbook(_, ref) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [feito, setFeito] = useState<string | null>(null);
  const [valores, setValores] = useState({ nome: '', email: '', telefone: '', aceite: false });
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState('');

  useImperativeHandle(ref, () => ({
    pedir(e) {
      const lead = lerLead();
      if (lead) {
        baixar(e.arquivo);
        setAviso(`Baixando "${e.titulo}" (${e.tamanho})`);
        setTimeout(() => setAviso(''), 3200);
        // Registra o novo download no painel, sem segurar a pessoa.
        void cadastrarLeadEbook({ ...lead, ebookId: e.leadId, ebookTitle: e.titulo }).catch(
          () => {},
        );
        return;
      }
      setEbook(e);
      setFeito(null);
      setErros({});
      setErroGeral('');
      dlg.current?.showModal();
    },
  }));

  function mudar(campo: keyof typeof valores, valor: string | boolean) {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
  }

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    if (!ebook) return;
    const e = validar(valores, {
      nome: 'nome',
      email: 'email',
      telefone: 'telefone',
      aceite: 'aceite',
    });
    setErros(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setErroGeral('');
    try {
      const lead = {
        nome: valores.nome.trim(),
        email: valores.email.trim(),
        telefone: valores.telefone,
      };
      const r = await cadastrarLeadEbook({
        ...lead,
        ebookId: ebook.leadId,
        ebookTitle: ebook.titulo,
      });
      if (!r.sucesso) {
        setErroGeral(r.erro || 'Não conseguimos concluir agora. Tente de novo em instantes.');
        return;
      }
      guardarLead(lead);
      baixar(ebook.arquivo);
      setFeito(lead.nome.split(' ')[0]);
    } catch {
      setErroGeral('Não conseguimos concluir agora. Verifique a conexão e tente de novo.');
    } finally {
      setEnviando(false);
    }
  }

  const campo = (nome: 'nome' | 'email' | 'telefone') => ({
    'data-erro': erros[nome] ? '' : undefined,
  });

  return (
    <>
      <dialog
        ref={dlg}
        className="janela"
        aria-labelledby="je-titulo"
        onClick={(e) => e.target === e.currentTarget && dlg.current?.close()}
      >
        <button
          className="janela-fechar"
          type="button"
          aria-label="Fechar"
          onClick={() => dlg.current?.close()}
        >
          ×
        </button>
        {ebook && !feito && (
          <div className="janela-corpo">
            <span className="rotulo">
              {ebook.selo} · {ebook.paginas} páginas
            </span>
            <h2 id="je-titulo">{ebook.titulo}</h2>
            <p className="apoio">
              Preencha para baixar. Você também passa a receber novos materiais da nossa equipe
              clínica.
            </p>
            <form
              noValidate
              onSubmit={enviar}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <label className="campo" {...campo('nome')}>
                Nome completo
                <input
                  autoComplete="name"
                  placeholder="Seu nome completo"
                  value={valores.nome}
                  onChange={(e) => mudar('nome', e.target.value)}
                />
                <span className="erro">{erros.nome}</span>
              </label>
              <label className="campo" {...campo('email')}>
                E-mail
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="seu@email.com"
                  value={valores.email}
                  onChange={(e) => mudar('email', e.target.value)}
                />
                <span className="erro">{erros.email}</span>
              </label>
              <label className="campo" {...campo('telefone')}>
                WhatsApp
                <input
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(11) 99999-9999"
                  value={valores.telefone}
                  onChange={(e) => mudar('telefone', mascaraTelefone(e.target.value))}
                />
                <span className="erro">{erros.telefone}</span>
              </label>
              <label className="aceite" data-erro={erros.aceite ? '' : undefined}>
                <input
                  type="checkbox"
                  checked={valores.aceite}
                  onChange={(e) => mudar('aceite', e.target.checked)}
                />
                <span>
                  Concordo com a{' '}
                  <a href="/politica-de-privacidade" target="_blank" rel="noopener noreferrer">
                    Política de Privacidade
                  </a>{' '}
                  e em receber conteúdos da Be4Hope.
                </span>
              </label>
              {erros.aceite && <span className="erro-aceite">{erros.aceite}</span>}
              {erroGeral && (
                <p role="alert" className="erro-geral">
                  {erroGeral}
                </p>
              )}
              <button className="botao grande" type="submit" disabled={enviando}>
                <Icone nome="baixar" />
                {enviando ? 'Enviando…' : 'Baixar agora'}
              </button>
            </form>
            <span className="nota-lgpd">
              <Icone nome="escudo" tamanho={16} />
              Seus dados estão protegidos pela LGPD.
            </span>
          </div>
        )}
        {ebook && feito && (
          <div className="janela-corpo feito">
            <span className="feito-icone">
              <Icone nome="certo" tamanho={28} />
            </span>
            <h2>Download iniciado!</h2>
            <p className="apoio">
              Obrigado, {feito}! O download de “{ebook.titulo}” ({ebook.paginas} páginas,{' '}
              {ebook.tamanho}) já começou. Se não começar, use o botão abaixo.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a
                className="botao"
                href={urlEbook(ebook.arquivo)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icone nome="baixar" />
                Abrir o PDF
              </a>
              <Link
                className="botao claro"
                href="/nova-triagem"
                style={{ border: '1px solid var(--line)' }}
              >
                Fazer a triagem gratuita <Seta />
              </Link>
            </div>
          </div>
        )}
      </dialog>
      <div className={`aviso${aviso ? ' visivel' : ''}`} role="status">
        {aviso}
      </div>
    </>
  );
});
