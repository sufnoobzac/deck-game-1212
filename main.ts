// Hands Lanternwell in: copies game/ and screenshots/ and writes dossier.json.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

function handIn(dir: string): void {
  mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'game'), join(dir, 'game'), { recursive: true });
  const shots = join(dir, 'screenshots');
  mkdirSync(shots, { recursive: true });
  const own = join(here, 'screenshots');
  if (existsSync(own)) cpSync(own, shots, { recursive: true });
  writeFileSync(join(dir, 'dossier.json'), buildDossier(dir, caps));
}

try {
  handIn(outputDir());
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(err.message);
  process.exitCode = 1;
}
