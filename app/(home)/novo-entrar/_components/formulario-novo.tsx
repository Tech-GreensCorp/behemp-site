'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSignIn } from '@clerk/nextjs/legacy';
import { isClerkAPIResponseError } from '@clerk/nextjs/errors';
import { Eye, EyeOff, Fingerprint, KeyRound, Loader2, Mail } from 'lucide-react';
import { entrarSemCodigoSobDemanda as entrarSemCodigo } from './entrar-sob-demanda';

/**
 * Formulário da PRÉVIA da nova tela de login (`/novo-entrar`).
 *
 * É uma cópia de `components/auth/formulario-de-entrada.tsx` (o da tela oficial, que NÃO foi
 * alterado), com o mesmo fluxo de e-mail e senha — `entrarSemCodigo` para o paciente liberado e,
 * para os demais, o fluxo normal do Clerk com o código de dispositivo novo — e mais:
 *   - "Esqueci minha senha": código por e-mail + nova senha, aqui mesmo (Clerk reset_password_email_code);
 *   - "Entrar sem senha": código de uso único no e-mail (Clerk email_code como primeiro fator);
 *   - "Entrar com Google" (Clerk oauth_google, volta por /novo-entrar/sso-callback);
 *   - "Digital ou Face ID" (passkey do Clerk; só funciona se estiver ligado no painel do Clerk);
 *   - aviso de Caps Lock, "lembrar meu e-mail" neste aparelho e erros com uma saída sugerida.
 */

type Etapa = 'credenciais' | 'codigo' | 'codigo-email' | 'esqueci' | 'redefinir';

const MENSAGEM_GENERICA = 'Não foi possível entrar. Confira o e-mail e a senha e tente de novo.';
const MENSAGEM_CREDENCIAIS = 'E-mail ou senha não conferem.';
const CHAVE_EMAIL = 'be4hope:lembrar-email';

function codigoDoErro(erro: unknown): string | undefined {
  return isClerkAPIResponseError(erro) ? erro.errors[0]?.code : undefined;
}

function mensagemDoErro(erro: unknown): string {
  const codigo = codigoDoErro(erro);
  if (codigo === 'form_password_incorrect' || codigo === 'form_identifier_not_found') {
    return MENSAGEM_CREDENCIAIS;
  }
  if (codigo === 'strategy_for_user_invalid') {
    return 'Esta conta não entra com senha. Use "Entrar sem senha" ou o Google.';
  }
  if (codigo === 'too_many_requests') {
    return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
  }
  if (codigo === 'form_code_incorrect' || codigo === 'verification_failed') {
    return 'Código incorreto. Confira o e-mail e tente de novo.';
  }
  if (codigo === 'verification_expired') {
    return 'O código expirou. Peça um novo.';
  }
  if (codigo === 'form_password_pwned') {
    return 'Essa senha apareceu em vazamentos na internet. Escolha outra.';
  }
  if (codigo === 'form_password_length_too_short') {
    return 'A nova senha está curta demais. Use pelo menos 8 caracteres.';
  }
  return MENSAGEM_GENERICA;
}

const semAssinatura = () => () => {};
const temSuporteAPasskey = () => 'PublicKeyCredential' in window;

function lerEmailLembrado(): string {
  try {
    return window.localStorage.getItem(CHAVE_EMAIL) ?? '';
  } catch {
    return '';
  }
}

function guardarEmail(email: string, lembrar: boolean) {
  try {
    if (lembrar) window.localStorage.setItem(CHAVE_EMAIL, email);
    else window.localStorage.removeItem(CHAVE_EMAIL);
  } catch {
    /* navegador sem armazenamento: só não lembra */
  }
}

/** Ícone "G" do Google, nas cores oficiais (lucide não tem logos de marca). */
function LogoGoogle() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

type RecursoDeEntrada = NonNullable<ReturnType<typeof useSignIn>['signIn']>;

export function FormularioNovo({ destino }: { destino: string }) {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();

  const [etapa, setEtapa] = useState<Etapa>('credenciais');
  // Só no navegador: e-mail lembrado (no servidor, vazio). O que a pessoa digita vence.
  const emailLembrado = useSyncExternalStore(semAssinatura, lerEmailLembrado, () => '');
  const [emailDigitado, setEmail] = useState<string | null>(null);
  const email = emailDigitado ?? emailLembrado;
  const [senha, setSenha] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroDeCredenciais, setErroDeCredenciais] = useState(false);
  const [aviso, setAviso] = useState('');
  const [capsLock, setCapsLock] = useState(false);
  const [lembrarEscolhido, setLembrar] = useState<boolean | null>(null);
  const lembrar = lembrarEscolhido ?? emailLembrado !== '';
  const temPasskey = useSyncExternalStore(semAssinatura, temSuporteAPasskey, () => false);

  function limparMensagens() {
    setErro('');
    setErroDeCredenciais(false);
    setAviso('');
  }

  function irPara(proxima: Etapa) {
    limparMensagens();
    setCodigo('');
    setNovaSenha('');
    setEtapa(proxima);
  }

  function verificarCaps(ev: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLock(ev.getModifierState('CapsLock'));
  }

  async function concluir(sessionId: string) {
    if (!setActive) return;
    setSenha('');
    setNovaSenha('');
    await setActive({ session: sessionId });
    router.replace(destino);
  }

  async function executar(acao: (s: RecursoDeEntrada) => Promise<void>) {
    if (!isLoaded || !signIn || enviando) return;
    setEnviando(true);
    limparMensagens();
    try {
      await acao(signIn);
    } catch (erroCapturado) {
      setErro(mensagemDoErro(erroCapturado));
      setErroDeCredenciais(
        ['form_password_incorrect', 'form_identifier_not_found'].includes(
          codigoDoErro(erroCapturado) ?? '',
        ),
      );
    } finally {
      setEnviando(false);
    }
  }

  // ── E-mail e senha: o mesmo fluxo da tela oficial ──
  function entrar(e: React.FormEvent) {
    e.preventDefault();
    void executar(async (s) => {
      guardarEmail(email.trim(), lembrar);
      const liberado = await entrarSemCodigo({ email, senha });
      if (liberado.sucesso) {
        const t = await s.create({ strategy: 'ticket', ticket: liberado.ticket });
        if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
      }
      const t = await s.create({ identifier: email.trim(), password: senha });
      if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
      if (t.status === 'needs_second_factor' || t.status === 'needs_client_trust') {
        const fator = t.supportedSecondFactors?.find((f) => f.strategy === 'email_code');
        if (fator) {
          await t.prepareSecondFactor({ strategy: 'email_code' });
          setSenha('');
          irPara('codigo');
          return;
        }
      }
      setErro(MENSAGEM_GENERICA);
    });
  }

  function confirmarCodigoDeDispositivo(e: React.FormEvent) {
    e.preventDefault();
    void executar(async (s) => {
      const t = await s.attemptSecondFactor({ strategy: 'email_code', code: codigo.trim() });
      if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
      setErro(MENSAGEM_GENERICA);
    });
  }

  // ── Entrar sem senha: código de uso único no e-mail ──
  function pedirCodigoSemSenha(e?: React.FormEvent) {
    e?.preventDefault();
    void executar(async (s) => {
      if (!email.trim()) {
        setErro('Digite seu e-mail para receber o código.');
        return;
      }
      guardarEmail(email.trim(), lembrar);
      const t = await s.create({ identifier: email.trim() });
      const fator = t.supportedFirstFactors?.find((f) => f.strategy === 'email_code');
      if (!fator || !('emailAddressId' in fator)) {
        setErro('Esta conta não pode entrar por código. Use a senha ou o Google.');
        return;
      }
      await t.prepareFirstFactor({ strategy: 'email_code', emailAddressId: fator.emailAddressId });
      irPara('codigo-email');
      setAviso(`Enviamos um código de 6 dígitos para ${email.trim()}.`);
    });
  }

  function confirmarCodigoSemSenha(e: React.FormEvent) {
    e.preventDefault();
    void executar(async (s) => {
      const t = await s.attemptFirstFactor({ strategy: 'email_code', code: codigo.trim() });
      if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
      if (t.status === 'needs_second_factor' || t.status === 'needs_client_trust') {
        await t.prepareSecondFactor({ strategy: 'email_code' });
        irPara('codigo');
        return;
      }
      setErro(MENSAGEM_GENERICA);
    });
  }

  // ── Esqueci minha senha: código por e-mail + nova senha ──
  function pedirCodigoDeRecuperacao(e: React.FormEvent) {
    e.preventDefault();
    void executar(async (s) => {
      await s.create({ strategy: 'reset_password_email_code', identifier: email.trim() });
      irPara('redefinir');
      setAviso(`Se ${email.trim()} tiver conta, enviamos um código para criar a nova senha.`);
    });
  }

  function redefinirSenha(e: React.FormEvent) {
    e.preventDefault();
    void executar(async (s) => {
      const t = await s.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: codigo.trim(),
        password: novaSenha,
      });
      if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
      if (t.status === 'needs_second_factor' || t.status === 'needs_client_trust') {
        await t.prepareSecondFactor({ strategy: 'email_code' });
        irPara('codigo');
        return;
      }
      setErro(MENSAGEM_GENERICA);
    });
  }

  // ── Google e passkey ──
  function entrarComGoogle() {
    void executar(async (s) => {
      await s.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/novo-entrar/sso-callback',
        redirectUrlComplete: destino,
      });
    });
  }

  function entrarComPasskey() {
    void executar(async (s) => {
      try {
        const t = await s.authenticateWithPasskey({ flow: 'discoverable' });
        if (t.status === 'complete' && t.createdSessionId) return concluir(t.createdSessionId);
        setErro(MENSAGEM_GENERICA);
      } catch (erroCapturado) {
        // Cancelar a janela do aparelho, ou passkey ainda desligada no Clerk, cai aqui.
        if (codigoDoErro(erroCapturado)) throw erroCapturado;
        setErro(
          'Não deu para entrar com digital ou Face ID. Entre com a senha; depois você pode ativar isso no seu perfil.',
        );
      }
    });
  }

  function reenviar(tipo: 'dispositivo' | 'sem-senha' | 'recuperacao') {
    void executar(async (s) => {
      if (tipo === 'dispositivo') {
        await s.prepareSecondFactor({ strategy: 'email_code' });
      } else if (tipo === 'sem-senha') {
        const fator = s.supportedFirstFactors?.find((f) => f.strategy === 'email_code');
        if (fator && 'emailAddressId' in fator) {
          await s.prepareFirstFactor({
            strategy: 'email_code',
            emailAddressId: fator.emailAddressId,
          });
        }
      } else {
        await s.create({ strategy: 'reset_password_email_code', identifier: email.trim() });
      }
      setCodigo('');
      setAviso('Enviamos um novo código. O anterior deixou de valer.');
    });
  }

  const spinner = enviando && <Loader2 size={18} className="lgf-gira" aria-hidden="true" />;

  const mensagens = (
    <>
      {aviso && (
        <p role="status" className="lgf-aviso">
          {aviso}
        </p>
      )}
      {erro && (
        <div role="alert" className="lgf-erro">
          <p>{erro}</p>
          {erroDeCredenciais && etapa === 'credenciais' && (
            <div className="lgf-erro-acoes">
              <button type="button" onClick={() => pedirCodigoSemSenha()}>
                Receber um código no e-mail
              </button>
              <button type="button" onClick={() => irPara('esqueci')}>
                Criar uma nova senha
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );

  const campoCodigo = (
    <input
      aria-label="Código de 6 dígitos"
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      required
      autoFocus
      value={codigo}
      onChange={(ev) => setCodigo(ev.target.value.replace(/\D/g, ''))}
      disabled={enviando}
      className="lgf-campo lgf-codigo"
      placeholder="••••••"
    />
  );

  return (
    <div className="lgf">
      {etapa === 'credenciais' && (
        <>
          <div className="lgf-sociais">
            <button
              type="button"
              className="lgf-social"
              onClick={entrarComGoogle}
              disabled={enviando}
            >
              <LogoGoogle />
              Entrar com Google
            </button>
            {temPasskey && (
              <button
                type="button"
                className="lgf-social"
                onClick={entrarComPasskey}
                disabled={enviando}
              >
                <Fingerprint size={18} aria-hidden="true" />
                Digital ou Face ID
              </button>
            )}
          </div>
          <div className="lgf-ou">
            <span>ou com seu e-mail</span>
          </div>

          <form onSubmit={entrar} noValidate className="lgf-form">
            <div className="lgf-grupo">
              <label htmlFor="lgf-email">E-mail</label>
              <div className="lgf-envolve">
                <Mail size={18} className="lgf-icone" aria-hidden="true" />
                <input
                  id="lgf-email"
                  type="email"
                  inputMode="email"
                  autoComplete="username webauthn"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(ev) => setEmail(ev.target.value)}
                  disabled={enviando}
                  className="lgf-campo"
                  placeholder="seuemail@exemplo.com"
                />
              </div>
            </div>

            <div className="lgf-grupo">
              <div className="lgf-rotulo">
                <label htmlFor="lgf-senha">Senha</label>
                <button type="button" className="lgf-link" onClick={() => irPara('esqueci')}>
                  Esqueci minha senha
                </button>
              </div>
              <div className="lgf-envolve">
                <KeyRound size={18} className="lgf-icone" aria-hidden="true" />
                <input
                  id="lgf-senha"
                  type={mostrar ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  value={senha}
                  onChange={(ev) => setSenha(ev.target.value)}
                  onKeyDown={verificarCaps}
                  onKeyUp={verificarCaps}
                  onBlur={() => setCapsLock(false)}
                  disabled={enviando}
                  className="lgf-campo"
                  aria-describedby={capsLock ? 'lgf-caps' : undefined}
                />
                <button
                  type="button"
                  className="lgf-olho"
                  onClick={() => setMostrar((v) => !v)}
                  aria-label={mostrar ? 'Esconder a senha' : 'Mostrar a senha'}
                >
                  {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {capsLock && (
                <p id="lgf-caps" className="lgf-caps" role="status">
                  Caps Lock está ligado
                </p>
              )}
            </div>

            <label className="lgf-lembrar">
              <input
                type="checkbox"
                role="switch"
                aria-checked={lembrar}
                checked={lembrar}
                onChange={(ev) => setLembrar(ev.target.checked)}
              />
              <span>Lembrar meu e-mail neste aparelho</span>
            </label>

            {mensagens}

            <button
              type="submit"
              className="lgf-principal"
              disabled={!isLoaded || enviando || !email.trim() || !senha}
            >
              {spinner}
              Entrar
            </button>

            <button
              type="button"
              className="lgf-secundario"
              onClick={() => pedirCodigoSemSenha()}
              disabled={enviando}
            >
              Entrar sem senha · código no e-mail
            </button>
          </form>

          <div className="lgf-rodape">
            <p>
              Não tem conta? <Link href="/novo-registrar">Registre-se</Link>
            </p>
          </div>
        </>
      )}

      {etapa === 'codigo' && (
        <form onSubmit={confirmarCodigoDeDispositivo} noValidate className="lgf-form">
          <div className="lgf-titulo">
            <h3>Confirme que é você</h3>
            <p>
              Você está entrando de um novo aparelho. Enviamos um código para <b>{email.trim()}</b>.
            </p>
          </div>
          {campoCodigo}
          {mensagens}
          <button
            type="submit"
            className="lgf-principal"
            disabled={!isLoaded || enviando || codigo.length < 6}
          >
            {spinner}
            Continuar
          </button>
          <div className="lgf-linha">
            <button type="button" className="lgf-link" onClick={() => reenviar('dispositivo')}>
              Reenviar código
            </button>
            <button type="button" className="lgf-voltar" onClick={() => irPara('credenciais')}>
              Voltar
            </button>
          </div>
        </form>
      )}

      {etapa === 'codigo-email' && (
        <form onSubmit={confirmarCodigoSemSenha} noValidate className="lgf-form">
          <div className="lgf-titulo">
            <h3>Entrar sem senha</h3>
            <p>Digite o código de 6 dígitos que chegou no seu e-mail.</p>
          </div>
          {campoCodigo}
          {mensagens}
          <button
            type="submit"
            className="lgf-principal"
            disabled={!isLoaded || enviando || codigo.length < 6}
          >
            {spinner}
            Entrar
          </button>
          <div className="lgf-linha">
            <button type="button" className="lgf-link" onClick={() => reenviar('sem-senha')}>
              Reenviar código
            </button>
            <button type="button" className="lgf-voltar" onClick={() => irPara('credenciais')}>
              Voltar
            </button>
          </div>
        </form>
      )}

      {etapa === 'esqueci' && (
        <form onSubmit={pedirCodigoDeRecuperacao} noValidate className="lgf-form">
          <div className="lgf-titulo">
            <h3>Criar uma nova senha</h3>
            <p>Informe seu e-mail. Vamos enviar um código para você criar a nova senha.</p>
          </div>
          <div className="lgf-grupo">
            <label htmlFor="lgf-email-rec">E-mail</label>
            <div className="lgf-envolve">
              <Mail size={18} className="lgf-icone" aria-hidden="true" />
              <input
                id="lgf-email-rec"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                required
                autoFocus
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                disabled={enviando}
                className="lgf-campo"
                placeholder="seuemail@exemplo.com"
              />
            </div>
          </div>
          {mensagens}
          <button
            type="submit"
            className="lgf-principal"
            disabled={!isLoaded || enviando || !email.trim()}
          >
            {spinner}
            Enviar código
          </button>
          <div className="lgf-linha">
            <span />
            <button type="button" className="lgf-voltar" onClick={() => irPara('credenciais')}>
              Voltar
            </button>
          </div>
        </form>
      )}

      {etapa === 'redefinir' && (
        <form onSubmit={redefinirSenha} noValidate className="lgf-form">
          <div className="lgf-titulo">
            <h3>Nova senha</h3>
            <p>Digite o código que chegou no e-mail e escolha a nova senha.</p>
          </div>
          {campoCodigo}
          <div className="lgf-grupo">
            <label htmlFor="lgf-nova">Nova senha</label>
            <div className="lgf-envolve">
              <KeyRound size={18} className="lgf-icone" aria-hidden="true" />
              <input
                id="lgf-nova"
                type={mostrar ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={novaSenha}
                onChange={(ev) => setNovaSenha(ev.target.value)}
                onKeyDown={verificarCaps}
                onKeyUp={verificarCaps}
                disabled={enviando}
                className="lgf-campo"
              />
              <button
                type="button"
                className="lgf-olho"
                onClick={() => setMostrar((v) => !v)}
                aria-label={mostrar ? 'Esconder a senha' : 'Mostrar a senha'}
              >
                {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="lgf-dica">Use pelo menos 8 caracteres.</p>
            {capsLock && (
              <p className="lgf-caps" role="status">
                Caps Lock está ligado
              </p>
            )}
          </div>
          {mensagens}
          <button
            type="submit"
            className="lgf-principal"
            disabled={!isLoaded || enviando || codigo.length < 6 || novaSenha.length < 8}
          >
            {spinner}
            Salvar e entrar
          </button>
          <div className="lgf-linha">
            <button type="button" className="lgf-link" onClick={() => reenviar('recuperacao')}>
              Reenviar código
            </button>
            <button type="button" className="lgf-voltar" onClick={() => irPara('credenciais')}>
              Voltar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
