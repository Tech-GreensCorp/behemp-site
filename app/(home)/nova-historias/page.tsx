import type { Metadata } from 'next';
import '../_novas/novas.css';
import './historias.css';
import { HistoriasNova } from './historias-nova';

export const metadata: Metadata = {
  title: 'Histórias',
  description:
    'Conheça jornadas de pacientes acolhidos pela Be4Hope no tratamento com a Medicina Endocanabinoide.',
  robots: { index: false, follow: false },
};

/** Prévia da nova página de Histórias (opção A aprovada). A oficial segue em /historias. */
export default function Page() {
  return <HistoriasNova />;
}
