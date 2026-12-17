import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginNovo } from '../_components/login-novo';
import '../../home.css';
import '../novo-entrar.css';

/**
 * Prévia da NOVA tela de login, no visual da nova home (`/nova-home`).
 *
 * A tela oficial continua em `app/(auth)/entrar` e não foi alterada. Esta prévia usa o mesmo
 * formulário (`FormularioDeEntrada`) e o mesmo widget do Clerk, então entrar por aqui funciona
 * igual; só muda o que fica em volta. Fica fora do Google enquanto é prévia.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { absolute: 'Entrar · Be4Hope' },
};

export default function PaginaNovoEntrar() {
  return (
    <Suspense>
      <LoginNovo />
    </Suspense>
  );
}
