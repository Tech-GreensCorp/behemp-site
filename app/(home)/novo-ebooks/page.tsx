import type { Metadata } from 'next';
import '../_novas/novas.css';
import './ebooks.css';
import { EbooksNova } from './ebooks-nova';

export const metadata: Metadata = {
  title: 'Ebooks',
  description: 'Guias gratuitos da equipe clínica da Be4Hope sobre a Medicina Endocanabinoide.',
  robots: { index: false, follow: false },
};

/** Prévia da nova página de Ebooks (opção C aprovada, a estante). A oficial segue em /ebooks. */
export default function Page() {
  return <EbooksNova />;
}
