// Sunset Kart entrypoint (Node 22, standard library only).
// Stages the static game and its screenshots into the output folder,
// then asks the vendored kit library to describe them in dossier.json.
// Try it locally:  MAKEFUN_OUTPUT_DIR=out node main.ts
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function stage(name: string): Promise<void> {
  const from = join(root, name);
  if (existsSync(from)) {
    await cp(from, join(outDir, name), { recursive: true });
  }
}

await mkdir(outDir, { recursive: true });
await stage('game');
await stage('screenshots');

try {
  await writeFile(join(outDir, 'dossier.json'), buildDossier(outDir, limits));
  console.log('dossier.json written');
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${(err as Error).message}`);
  process.exitCode = 1;
}
