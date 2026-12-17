import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * 🔴 O TYPE-CHECK NÃO PODE DEPENDER DO TETO PADRÃO DE MEMÓRIA DO NODE.
 *
 * Em 17/12/2026 o deploy #248 (merge do PR #199) caiu no passo "Type-check (portão absoluto)" com
 * `FATAL ERROR: Ineffective mark-compacts near heap limit … JavaScript heap out of memory` — e o
 * MESMO código tinha passado no portão do PR (#623) minutos antes. Não era erro de tipo: o `tsc`
 * deste projeto usa ~2 GB (5 200+ arquivos), exatamente o teto padrão do runner, então passa ou
 * cai conforme o coletor de lixo. O sintoma é o pior possível: o deploy da `main` vermelho sem
 * que nenhum erro de código exista.
 *
 * A folga mora no SCRIPT (`pnpm typecheck`), e os dois workflows chamam o script — assim o portão
 * do PR, o do deploy e a máquina de quem desenvolve rodam com o mesmo teto.
 */

const RAIZ = join(__dirname, '..', '..');
const ler = (p: string) => readFileSync(join(RAIZ, p), 'utf8');

const scripts = JSON.parse(ler('package.json')).scripts as Record<string, string>;

describe('o type-check tem folga de memória', () => {
  it('o script `typecheck` roda o tsc com teto de heap de pelo menos 4 GB', () => {
    expect(scripts.typecheck).toBeTruthy(); // vacuidade
    const m = scripts.typecheck.match(/--max-old-space-size=(\d+)/);
    expect(m, scripts.typecheck).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThanOrEqual(4096);
  });

  it('…e continua sendo `tsc --noEmit` (o portão absoluto de zero erro)', () => {
    expect(scripts.typecheck).toMatch(/typescript\/bin\/tsc/);
    expect(scripts.typecheck).toMatch(/--noEmit/);
  });

  it.each(['.github/workflows/deploy.yml', '.github/workflows/ci.yml'])(
    '%s chama `pnpm typecheck`, e não o tsc direto (que perderia o teto)',
    (arquivo) => {
      const yml = ler(arquivo);
      expect(yml).toMatch(/run: pnpm typecheck/);
      expect(yml).not.toMatch(/run: (pnpm exec |npx )?tsc\b/);
    },
  );
});
