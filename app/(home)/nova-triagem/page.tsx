import type { Metadata } from 'next';
import { TriagemNova } from './_components/triagem-nova';
import '../home.css';
import '../novo-entrar/novo-entrar.css';
import './nova-triagem.css';

/**
 * Prévia da NOVA página de triagem, no visual da nova home e do novo login.
 * A triagem oficial continua em `app/(public)/triagem` e não foi alterada; esta usa os mesmos
 * campos e o mesmo envio (`criarTriagem`). Fica fora do Google enquanto é prévia.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { absolute: 'Triagem gratuita · Be4Hope' },
};

export default function PaginaNovaTriagem() {
  return <TriagemNova />;
}
