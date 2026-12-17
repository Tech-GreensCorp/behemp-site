'use server';

import type { ResultadoDaEntrada } from '@/app/_actions/entrar-so-com-senha';

/**
 * Mesma action oficial de entrar só com e-mail e senha, carregada só no clique em "Entrar".
 *
 * Importar a oficial direto faz o módulo do banco (lib/db) ser carregado junto com a página.
 * Sem DATABASE_URL (ambiente local sem .env), isso derruba a tela inteira antes de a pessoa
 * digitar algo. Assim a página sempre abre, e a regra de entrada continua sendo a oficial.
 */
export async function entrarSemCodigoSobDemanda(
  entrada: Parameters<typeof import('@/app/_actions/entrar-so-com-senha').entrarSemCodigo>[0],
): Promise<ResultadoDaEntrada> {
  const { entrarSemCodigo } = await import('@/app/_actions/entrar-so-com-senha');
  return entrarSemCodigo(entrada);
}
