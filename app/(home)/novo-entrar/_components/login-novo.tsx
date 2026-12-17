'use client';

import { SignIn, useAuth } from '@clerk/nextjs';
import Image from 'next/image';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { destinoInternoSeguro } from '@/lib/auth/destino-interno';
import { WHATSAPP_URL } from '../../_components/constantes';
import { Icone } from '../../_components/icones';
import { FormularioNovo } from './formulario-novo';
import { NavDoLogin } from './nav-do-login';

/** Textos do painel da esquerda. */
const TEXTO = {
  titulo: 'Você não precisa enfrentar tudo',
  destaque: 'sozinho(a).',
  sub: 'Acompanhe sua jornada, suas consultas e seus documentos em um só lugar.',
  selos: [
    ['8.000+', 'pacientes'],
    ['26', 'estados'],
    ['24', 'anos'],
    ['ONG', 'sem fins lucrativos'],
  ],
  chips: ['Consulta 100% on-line', 'Triagem gratuita'],
} as const;

/**
 * Tela de login no visual da nova home. A lógica de entrar é a MESMA da tela oficial
 * (`app/(auth)/entrar/[[...sign-in]]/page.tsx`): formulário nosso na raiz, widget do Clerk nas
 * etapas dele (Google, código por e-mail, recuperação de senha), destino filtrado contra
 * redirecionamento aberto e quem já está logado vai direto ao destino.
 */
export function LoginNovo() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Subcaminho (`/novo-entrar/factor-two`, `/novo-entrar/sso-callback`…) é etapa do Clerk em andamento.
  const emEtapaDoClerk = Boolean(useParams<{ 'sign-in'?: string[] }>()['sign-in']?.length);
  const texto = TEXTO;
  // 🔴 O destino vem da URL: só caminho interno passa (evita redirecionamento aberto).
  const redirectUrl = destinoInternoSeguro(searchParams.get('redirect_url'));

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace(redirectUrl);
  }, [isLoaded, isSignedIn, router, redirectUrl]);

  return (
    <div className="nh lg">
      {/* Fundo da tela inteira: degradê creme/pêssego, manchas de luz e logos "be." bem claras. */}
      <div className="lg-fundo" aria-hidden="true">
        <div className="lg-mesh" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        {/* logos "be." bem claras espalhadas no fundo, só decoração */}
        <div className="lg-marcas" aria-hidden="true">
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
          <span>be.</span>
        </div>
      </div>
      <NavDoLogin />

      <main className="lg-grid">
        {/* ── Painel com a voluntária saindo do círculo, como o topo da nova home ── */}
        <section className="lg-painel" aria-labelledby="lg-titulo">
          <span className="eyebrow">Plataforma do médico e do paciente</span>
          <div className="lg-texto">
            <h1 id="lg-titulo">
              {texto.titulo} <em className="acc">{texto.destaque}</em>
            </h1>
            <p className="lg-sub">{texto.sub}</p>
            <ul className="lg-selos" aria-label="A Be4Hope em números">
              {texto.selos.map(([numero, rotulo]) => (
                <li key={rotulo}>
                  <b>{numero}</b> {rotulo}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg-palco">
            <div className="lg-anel" aria-hidden="true" />
            <div className="lg-orbe" aria-hidden="true" />
            <div className="lg-pop">
              <Image
                src="/home/login-voluntaria-recorte.webp"
                alt="Voluntária da Be4Hope de camisa polo com o logo be. sorrindo"
                width={832}
                height={1262}
                unoptimized
                priority
              />
            </div>
            <div className="lg-chip c1">
              <span className="dot">
                <Icone nome="estetoscopio" />
              </span>
              {texto.chips[0]}
            </div>
            <div className="lg-chip c2">
              <span className="dot">
                <Icone nome="escudo" />
              </span>
              {texto.chips[1]}
            </div>
          </div>

          <figure className="lg-depo">
            <span className="lg-avatar" aria-hidden="true">
              M
            </span>
            <div>
              <blockquote>
                “O que mais me marcou foi não ter ninguém me empurrando nada, só me explicando, no
                meu tempo.”
              </blockquote>
              <figcaption>Maria S., 47 · Campinas</figcaption>
            </div>
          </figure>
        </section>

        {/* ── Formulário ── */}
        <section className="lg-form" aria-labelledby="lg-entrar">
          <div className="lg-caixa">
            <div className="lg-cabeca">
              <h2 id="lg-entrar">Bem-vindo</h2>
              <p>Entre para acompanhar sua jornada de cuidado.</p>
            </div>

            {!emEtapaDoClerk ? (
              <FormularioNovo destino={redirectUrl} />
            ) : (
              // etapas do Clerk em andamento (volta do Google, por exemplo)
              <SignIn
                path="/novo-entrar"
                signUpUrl="/registrar-se"
                forceRedirectUrl={redirectUrl}
                appearance={{
                  options: { logoPlacement: 'none', socialButtonsVariant: 'iconButton' },
                  variables: {
                    colorPrimary: '#EA5429',
                    colorBackground: '#ffffff',
                    colorInput: '#ffffff',
                    colorForeground: '#1A1612',
                    colorMutedForeground: '#6E655C',
                    colorInputForeground: '#1A1612',
                    borderRadius: '1rem',
                    fontFamily: 'inherit',
                  },
                  elements: {
                    card: 'shadow-none border-0 rounded-[28px]',
                    headerTitle: 'hidden',
                    headerSubtitle: 'hidden',
                    formButtonPrimary:
                      'bg-[#EA5429] hover:bg-[#C9431C] text-white font-semibold rounded-full px-8 h-12',
                    formFieldInput: 'h-12 rounded-2xl',
                    footerActionLink: 'text-[#EA5429] hover:text-[#C9431C] font-semibold',
                  },
                }}
              />
            )}

            <div className="lg-ajuda">
              <span>
                <Icone nome="escudo" />
                Conexão segura · LGPD
              </span>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                Dúvidas? <b>Fale no WhatsApp</b>
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
