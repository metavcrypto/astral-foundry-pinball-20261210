// Astral Foundry — make.fun best-pinball-game-20261208-1600 submission entrypoint (Node 22, stdlib only).
import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDeliverableTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(projectRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsSrc = join(projectRoot, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function collectDossierRefusals(dir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    issues.push('dossier: game/ directory is missing');
  } else {
    let totalEntries = 0;
    let totalBytes = 0;
    let hasIndex = false;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const cur = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of readdirSync(cur, { withFileTypes: true })) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        totalEntries += 1;
        if (Buffer.byteLength(relPath) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          issues.push(`dossier cap: game/${relPath} exceeds max path bytes`);
        }
        const st = lstatSync(join(gameDir, relPath));
        if (st.isDirectory()) {
          stack.push(relPath);
        } else if (st.isFile()) {
          totalBytes += st.size;
          if (relPath === 'index.html') {
            hasIndex = true;
            if (st.size > INDEX_HTML_MAX_BYTES) {
              issues.push(`dossier cap: game/index.html is ${fmt(st.size)} bytes`);
            }
          }
        } else {
          issues.push(`dossier: game/${relPath} is not a regular file or directory`);
        }
      }
    }
    if (!hasIndex) issues.push('dossier: game/index.html is missing');
    if (totalEntries > (caps.game_max_files ?? Infinity)) {
      issues.push(`dossier cap: game/ has ${fmt(totalEntries)} entries`);
    }
    if (totalBytes > (caps.game_max_bytes ?? Infinity)) {
      issues.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    issues.push('dossier: screenshots/ directory is missing');
  } else {
    const files = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (files.length === 0) issues.push('dossier: screenshots/ contains no images');
    if (files.length > maxShots) issues.push(`dossier cap: screenshots/ has ${files.length} files (max ${maxShots})`);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of files) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: invalid screenshot filename screenshots/${name}`);
      }
      const size = lstatSync(full).size;
      if (size > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(full, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!head.equals(pngSig) && !isJpeg) {
        issues.push(`dossier: screenshots/${name} is not a valid PNG or JPEG`);
      }
    }
  }
  return issues;
}

copyDeliverableTree();

try {
  const dossierBytes = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = collectDossierRefusals(outputDir, CAPS);
  console.error(`main.ts: failed to write dossier.json (${err.message})`);
  for (const line of problems) console.error(`  ${line}`);
  process.exitCode = 1;
}
