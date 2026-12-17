import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegistroNovo } from '../_components/registro-novo';
import '../../home.css';
import '../../novo-entrar/novo-entrar.css';
import '../novo-registrar.css';

/** Prévia da NOVA tela de cadastro, no visual do novo login. A oficial segue em /registrar-se. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { absolute: 'Criar conta · Be4Hope' },
};

export default function PaginaNovoRegistrar() {
  return (
    <Suspense>
      <RegistroNovo />
    </Suspense>
  );
}
