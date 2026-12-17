import type { Metadata } from 'next';
import '../_novas/novas.css';
import './programa.css';
import { ProgramaNovo } from './programa-novo';

export const metadata: Metadata = {
  title: 'Programa de Acesso Solidário',
  description:
    'Acesso responsável e transparente à Medicina Endocanabinoide para pacientes em vulnerabilidade social ou econômica.',
  robots: { index: false, follow: false },
};

/** Prévia da nova página do Programa (opção B aprovada). A oficial segue em /programa-acesso-solidario. */
export default function Page() {
  return <ProgramaNovo />;
}
