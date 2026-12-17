'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { enviarContato } from '../_novas/acoes';
import { linkWhatsApp } from '../_novas/dados';
import { Icone, Seta } from '../_novas/icones';
import { Rodape, Topo } from '../_novas/topo';
import { type Erros, validar } from '../_novas/validacao';

const ASSUNTOS: { nome: string; dica?: ReactNode }[] = [
  {
    nome: 'Quero começar um tratamento',
    dica: (
      <>
        Dica: o caminho mais rápido é a triagem gratuita.{' '}
        <Link href="/nova-triagem">Fazer a triagem →</Link>
      </>
    ),
  },
  {
    nome: 'Já sou paciente',
    dica: (
      <>
        Dica: pacientes também falam com a equipe pela área do paciente.{' '}
        <Link href="/novo-entrar">Entrar →</Link>
      </>
    ),
  },
  {
    nome: 'Sou médico',
    dica: 'Conte sua especialidade e cidade. Nossa equipe de parcerias médicas retorna o contato.',
  },
  { nome: 'Outro assunto' },
];

const RAPIDAS = [
  [
    'É legal no Brasil?',
    'Sim. A Anvisa regulamenta o uso medicinal. A Be4Hope cuida de toda a documentação para você.',
  ],
  ['Preciso de receita?', 'Sim. A receita é emitida pelo médico especialista durante a consulta.'],
  [
    'Como é a consulta on-line?',
    'Por videoconferência no Google Meet, com link e lembrete por e-mail. Dura em média 60 minutos.',
  ],
  [
    'Quais condições são tratadas?',
    'Dor crônica, epilepsia, ansiedade, depressão, insônia, esclerose múltipla, entre outras, sempre com avaliação individual.',
  ],
  [
    'Meus dados são protegidos?',
    'Sim. Seguimos a LGPD, e seus dados clínicos ficam acessíveis apenas ao seu médico responsável.',
  ],
];

const VAZIO = { nome: '', email: '', mensagem: '', aceite: false };

export function ContatoNovo() {
  const [assunto, setAssunto] = useState('');
  const [valores, setValores] = useState(VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState<string | null>(null);
  const dica = ASSUNTOS.find((a) => a.nome === assunto)?.dica;

  function mudar(campo: keyof typeof VAZIO, valor: string | boolean) {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
  }

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validar(valores, {
      nome: 'nome',
      email: 'email',
      mensagem: 'mensagem',
      aceite: 'aceite',
    });
    if (!assunto) e.assunto = 'Escolha um assunto.';
    setErros(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setErroGeral('');
    try {
      const r = await enviarContato({
        nome: valores.nome.trim(),
        email: valores.email.trim(),
        assunto,
        mensagem: valores.mensagem.trim(),
      });
      if (!r.sucesso) {
        setErroGeral(
          r.erro || 'Não conseguimos enviar agora. Tente de novo ou fale pelo WhatsApp.',
        );
        return;
      }
      setEnviado(valores.nome.trim().split(' ')[0]);
    } catch {
      setErroGeral('Não conseguimos enviar agora. Verifique a conexão ou fale pelo WhatsApp.');
    } finally {
      setEnviando(false);
    }
  }

  function novaMensagem() {
    setValores(VAZIO);
    setAssunto('');
    setErros({});
    setEnviado(null);
  }

  return (
    <div className="np">
      <div className="pagina fundo-pessego">
        <Topo atual="contato" />
        <main className="largura conteudo">
          <section className="palco">
            <div className="lado">
              <div>
                <h1>
                  Fale com <em>gente de verdade.</em>
                </h1>
                <p>
                  Escolha como prefere falar. Do outro lado tem sempre uma pessoa da nossa equipe.
                </p>
              </div>
              <div className="lista">
                <a
                  className="item zap"
                  href={linkWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="ic">
                    <Icone nome="whatsapp" tamanho={22} />
                  </span>
                  <span>
                    <b>WhatsApp</b>
                    <br />
                    <small>Resposta em até 4h úteis</small>
                  </span>
                </a>
                <a className="item" href="mailto:hello@be4hope.org">
                  <span className="ic">
                    <Icone nome="email" tamanho={22} />
                  </span>
                  <span>
                    <b>hello@be4hope.org</b>
                    <br />
                    <small>Resposta em até 24h</small>
                  </span>
                </a>
                <a
                  className="item"
                  href="https://instagram.com/be_4hope"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="ic">
                    <Icone nome="instagram" tamanho={22} />
                  </span>
                  <span>
                    <b>@be_4hope</b>
                    <br />
                    <small>Novidades e bastidores</small>
                  </span>
                </a>
              </div>
              <span className="rodinha">São Paulo, SP · atendimento 100% on-line</span>
            </div>

            <div className="formulario">
              {enviado ? (
                <div className="feito trocando">
                  <span className="feito-icone">
                    <Icone nome="certo" tamanho={28} />
                  </span>
                  <h2 style={{ fontSize: 28 }}>Obrigado, {enviado}!</h2>
                  <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
                    Recebemos a sua mensagem e enviamos uma confirmação para o seu e-mail. Uma
                    pessoa da equipe responde em até 24h. Se for urgente, fale pelo WhatsApp.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <a
                      className="botao"
                      href={linkWhatsApp()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icone nome="whatsapp" />
                      Falar no WhatsApp
                    </a>
                    <button
                      className="botao claro"
                      type="button"
                      onClick={novaMensagem}
                      style={{ border: '1px solid var(--line)' }}
                    >
                      Escrever outra mensagem
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={enviar}
                  style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
                >
                  <span className="rotulo">Envie uma mensagem</span>
                  <h2>
                    Conte para a gente <em>como podemos ajudar.</em>
                  </h2>
                  <div
                    className="assuntos"
                    role="group"
                    aria-label="Assunto"
                    data-erro={erros.assunto ? '' : undefined}
                  >
                    {ASSUNTOS.map((a) => (
                      <button
                        key={a.nome}
                        type="button"
                        aria-pressed={assunto === a.nome}
                        onClick={() => {
                          setAssunto(a.nome);
                          setErros((e) => ({ ...e, assunto: '' }));
                        }}
                      >
                        {a.nome}
                      </button>
                    ))}
                  </div>
                  {erros.assunto && <span className="erro-geral">{erros.assunto}</span>}
                  {dica && <p className="dica-assunto">{dica}</p>}
                  <div className="dupla">
                    <label className="campo" data-erro={erros.nome ? '' : undefined}>
                      Nome completo
                      <input
                        autoComplete="name"
                        placeholder="Seu nome completo"
                        value={valores.nome}
                        onChange={(e) => mudar('nome', e.target.value)}
                      />
                      <span className="erro">{erros.nome}</span>
                    </label>
                    <label className="campo" data-erro={erros.email ? '' : undefined}>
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
                  </div>
                  <label className="campo" data-erro={erros.mensagem ? '' : undefined}>
                    Mensagem
                    <textarea
                      rows={5}
                      placeholder="Escreva aqui…"
                      value={valores.mensagem}
                      onChange={(e) => mudar('mensagem', e.target.value)}
                    />
                    <span className="erro">{erros.mensagem}</span>
                  </label>
                  <label className="aceite" data-erro={erros.aceite ? '' : undefined}>
                    <input
                      type="checkbox"
                      checked={valores.aceite}
                      onChange={(e) => mudar('aceite', e.target.checked)}
                    />
                    <span>
                      Li e concordo com a{' '}
                      <a href="/politica-de-privacidade" target="_blank" rel="noopener noreferrer">
                        Política de Privacidade
                      </a>
                      .
                    </span>
                  </label>
                  {erros.aceite && <span className="erro-aceite">{erros.aceite}</span>}
                  {erroGeral && (
                    <p role="alert" className="erro-geral">
                      {erroGeral}
                    </p>
                  )}
                  <button
                    className="botao grande"
                    type="submit"
                    disabled={enviando}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {enviando ? 'Enviando…' : 'Enviar mensagem'} {!enviando && <Seta />}
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="rapidas">
            <h2>
              Respostas <em>rápidas</em>
            </h2>
            <div className="grade">
              {RAPIDAS.map(([p, r]) => (
                <div key={p}>
                  <b>{p}</b>
                  <p>{r}</p>
                </div>
              ))}
              <div className="cta">
                <b>Pronto para começar?</b>
                <p>A triagem é gratuita e leva poucos minutos.</p>
                <Link
                  className="botao claro"
                  href="/nova-triagem"
                  style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
                >
                  Iniciar triagem gratuita <Seta />
                </Link>
              </div>
            </div>
          </section>
        </main>
        <Rodape />
      </div>
    </div>
  );
}
