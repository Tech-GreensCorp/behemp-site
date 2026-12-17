import type { Metadata } from 'next';
import '../_novas/novas.css';
import './contato.css';
import { ContatoNovo } from './contato-novo';

export const metadata: Metadata = {
  title: 'Contato',
  description: 'Fale com a equipe Be4Hope: WhatsApp, e-mail, Instagram ou formulário.',
  robots: { index: false, follow: false },
};

/** Prévia da nova página de Contato (opção B aprovada). A oficial segue em /contato. */
export default function Page() {
  return <ContatoNovo />;
}
