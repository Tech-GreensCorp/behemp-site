'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSignUp } from '@clerk/nextjs/legacy';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { traduzirErroDoClerk } from '@/lib/auth/erro-do-clerk';
import { linkDeRetomada, type IntencaoDeAgendamento } from '@/lib/agendamento/intencao';

/**
 * Cadastro básico DENTRO da etapa de identificação do agendamento público — sem mandar a
 * pessoa para `/registrar-se`.
 *
 * 🔴 O QUE ESTE FORMULÁRIO NÃO FAZ: não grava nada no nosso banco e não reserva horário. Quem
 * cria a conta é o Clerk (`signUp.create`), e ela só passa a existir quando o código do e-mail é
 * confirmado — quem desiste antes disso não deixa `users` nem consulta. Depois da confirmação, a
 * linha de `users`/`pacientes` nasce pelo mesmo caminho de sempre (`/redirect` em modo fallback,
 * mais o webhook do Clerk), e a pessoa vai para a REVISÃO, onde o clique em "Reservar" é o único
 * que cria consulta.
 *
 * ⚠️ É "básico" de propósito: nome, e-mail, telefone, senha e o aceite. O endereço (CEP), que
 * `/registrar-se` exige, NÃO é pedido aqui — o painel do paciente já cobra quem ficar sem ele
 * (`AvisoDeEnderecoPendente`).
 */

function formatarTelefone(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

interface AgendamentoCadastroProps {
  intencao: IntencaoDeAgendamento;
  onVoltar: () => void;
  /** "Já tenho conta": troca para o login DENTRO do fluxo, sem sair da página. */
  onJaTenhoConta: () => void;
}

export function AgendamentoCadastro({
  intencao,
  onVoltar,
  onJaTenhoConta,
}: AgendamentoCadastroProps) {
  const router = useRouter();
  const { isLoaded, signUp, setActive } = useSignUp();

  const [fase, setFase] = useState<'dados' | 'codigo'>('dados');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [aceitou, setAceitou] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState('');
  const [emailJaExiste, setEmailJaExiste] = useState(false);
  // Já existe um cadastro PENDENTE no Clerk (criado, aguardando o código do e-mail).
  const [pendente, setPendente] = useState(false);

  function validar(): string | null {
    if (nome.trim().split(/\s+/).length < 2) {
      return 'Informe seu nome completo (nome e sobrenome).';
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Informe um e-mail válido.';
    const digitos = telefone.replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 11) {
      return 'Informe um telefone válido com DDD (10 ou 11 dígitos).';
    }
    if (senha.length < 8) return 'A senha deve conter no mínimo 8 caracteres.';
    if (!aceitou) return 'Você precisa aceitar a Política de Privacidade e os Termos de Uso.';
    return null;
  }

  async function criarConta(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoaded || enviando) return;

    const invalido = validar();
    if (invalido) {
      setErro(invalido);
      return;
    }

    setEnviando(true);
    setErro('');
    setEmailJaExiste(false);

    const partes = nome.trim().split(/\s+/);
    const campos = {
      emailAddress: email.trim(),
      password: senha,
      firstName: partes[0],
      lastName: partes.slice(1).join(' '),
      unsafeMetadata: { phone: `+55${telefone.replace(/\D/g, '')}` },
    };
    try {
      // 🔴 "Corrigir meus dados" volta a este envio COM cadastro pendente: chamar `create` de
      // novo faz o Clerk responder `form_identifier_exists`, e a tela diria "já existe uma conta"
      // a quem está no meio do próprio cadastro. Pendente → `update`.
      if (pendente) await signUp.update(campos);
      else await signUp.create(campos);
      setPendente(true);
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setCodigo('');
      setFase('codigo');
    } catch (err) {
      const t = traduzirErroDoClerk(err);
      setErro(t.mensagem);
      setEmailJaExiste(t.emailJaExiste);
    } finally {
      setEnviando(false);
    }
  }

  async function confirmarCodigo(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoaded || enviando) return;

    setEnviando(true);
    setErro('');
    try {
      const resultado = await signUp.attemptEmailAddressVerification({ code: codigo });
      if (resultado.status !== 'complete') {
        setErro('A verificação não pôde ser concluída. Tente novamente.');
        return;
      }

      setEntrando(true);
      await setActive({ session: resultado.createdSessionId });
      // A linha de `users`/`pacientes` em modo fallback é criada por `/redirect` (o webhook do
      // Clerk é assíncrono e pode não ter rodado). Basta chamar; não seguimos o redirect.
      try {
        await fetch('/redirect', { redirect: 'manual' });
      } catch {
        // Segue: a revisão avisa se o cadastro de paciente ainda não existir.
      }
      router.push(linkDeRetomada(intencao));
    } catch (err) {
      setEntrando(false);
      setErro(traduzirErroDoClerk(err).mensagem);
    } finally {
      setEnviando(false);
    }
  }

  async function reenviarCodigo() {
    if (!isLoaded || enviando) return;
    setEnviando(true);
    setErro('');
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      // Cada reenvio invalida o código anterior: limpa o campo para não digitar o velho.
      setCodigo('');
      toast.success('Enviamos um novo código para o seu e-mail.');
    } catch (err) {
      setErro(traduzirErroDoClerk(err).mensagem);
    } finally {
      setEnviando(false);
    }
  }

  if (entrando) {
    return (
      <Card className="mx-auto w-full max-w-xl rounded-2xl border-0 shadow-sm">
        <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-16 text-sm">
          <Loader2 size={16} className="animate-spin" />
          Conta criada! Preparando a revisão do seu agendamento…
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-xl rounded-2xl border-0 shadow-sm">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">
            {fase === 'dados' ? 'Dados do paciente' : 'Confirme seu e-mail'}
          </h2>
          {fase === 'dados' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onJaTenhoConta}
              className="rounded-full"
            >
              Já tenho conta
            </Button>
          )}
        </div>

        {fase === 'dados' ? (
          <form onSubmit={criarConta} className="space-y-3.5" noValidate>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Campo id="cad-nome" rotulo="Nome completo *">
                <Input
                  id="cad-nome"
                  autoComplete="name"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome e sobrenome"
                  className="h-10"
                />
              </Campo>
              <Campo id="cad-email" rotulo="E-mail *">
                <Input
                  id="cad-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="h-10"
                />
              </Campo>
              <Campo id="cad-telefone" rotulo="Telefone (com DDD) *">
                <Input
                  id="cad-telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  placeholder="(11) 90000-0000"
                  className="h-10"
                />
              </Campo>
              <Campo id="cad-senha" rotulo="Crie uma senha *">
                <div className="relative">
                  <Input
                    id="cad-senha"
                    type={mostrarSenha ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Mínimo de 8 caracteres"
                    className="h-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((v) => !v)}
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                    className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-11 items-center justify-center"
                  >
                    {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Campo>
            </div>

            <label className="text-muted-foreground flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={aceitou}
                onChange={(e) => setAceitou(e.target.checked)}
                className="accent-primary mt-0.5 h-4 w-4 shrink-0"
              />
              <span className="text-left!">
                Li e concordo com a{' '}
                <Link
                  href="/politica-de-privacidade"
                  target="_blank"
                  className="text-primary font-semibold hover:underline"
                >
                  Política de Privacidade
                </Link>{' '}
                e os{' '}
                <Link
                  href="/termos-de-uso"
                  target="_blank"
                  className="text-primary font-semibold hover:underline"
                >
                  Termos de Uso
                </Link>
                .
              </span>
            </label>

            {erro && <Aviso erro={erro} onEntrar={emailJaExiste ? onJaTenhoConta : undefined} />}

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button type="button" variant="outline" onClick={onVoltar} className="sm:w-28">
                Voltar
              </Button>
              <Button type="submit" disabled={!isLoaded || enviando} className="flex-1 gap-2">
                {enviando && <Loader2 size={16} className="animate-spin" />}
                Criar conta e continuar
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={confirmarCodigo} className="space-y-4" noValidate>
            <p className="text-muted-foreground text-left! text-sm">
              Enviamos um código de 6 dígitos para <strong>{email.trim()}</strong>. Digite-o abaixo
              para criar sua conta.
            </p>
            <Campo id="cad-codigo" rotulo="Código de verificação">
              <Input
                id="cad-codigo"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="h-12 text-center text-lg font-bold tracking-[0.5em] placeholder:tracking-normal"
              />
            </Campo>

            {erro && <Aviso erro={erro} />}

            <Button
              type="submit"
              disabled={!isLoaded || enviando || codigo.length < 6}
              className="w-full gap-2"
            >
              {enviando && <Loader2 size={16} className="animate-spin" />}
              Confirmar código
            </Button>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={reenviarCodigo}
                disabled={enviando}
              >
                Reenviar código
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setErro('');
                  setFase('dados');
                }}
                disabled={enviando}
              >
                Corrigir meus dados
              </Button>
            </div>
          </form>
        )}
        {/* O Clerk exige este elemento para a proteção contra robôs (CAPTCHA). */}
        <div id="clerk-captcha" className="empty:hidden" />
      </CardContent>
    </Card>
  );
}

function Campo({
  id,
  rotulo,
  children,
}: {
  id: string;
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium">
        {rotulo}
      </Label>
      {children}
    </div>
  );
}

function Aviso({ erro, onEntrar }: { erro: string; onEntrar?: () => void }) {
  return (
    <div
      role="alert"
      className="border-destructive/30 bg-destructive/5 text-destructive rounded-xl border p-3 text-xs font-medium"
    >
      <p className="text-left!">{erro}</p>
      {onEntrar && (
        <button
          type="button"
          onClick={onEntrar}
          className="mt-1 inline-block font-semibold underline"
        >
          Entrar com este e-mail
        </button>
      )}
    </div>
  );
}
