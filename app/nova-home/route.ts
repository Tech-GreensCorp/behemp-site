import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Nova home (prévia) — servida em /nova-home, separada da home atual.
 *
 * A página é um HTML autocontido (imagens e vídeo embutidos, GSAP/Lenis em public/nova-home/vendor),
 * por isso vem como arquivo e não passa pelo layout público (navbar/rodapé do site).
 * Gerada no build (force-static). Fica fora do Google (noindex) enquanto for prévia.
 * Quando virar a home de verdade, portar para app/(public)/page.tsx.
 */
export const dynamic = 'force-static';

export async function GET() {
  const html = await readFile(
    path.join(process.cwd(), 'app', 'nova-home', 'nova-home.html'),
    'utf8',
  );
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex, nofollow',
      'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
