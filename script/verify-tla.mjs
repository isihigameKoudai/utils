#!/usr/bin/env node
/**
 * リポジトリ内の *.tla.ts を探索し、tla (tla-ts) で順に検査する。
 * 1 つでも不変条件違反（exit 12）やエラーがあれば非ゼロで終了する。
 *
 * usage: pnpm verify:tla  （= node script/verify-tla.mjs）
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOTS = ['apps', 'packages'];
const SKIP = new Set(['node_modules', 'dist', 'build', '.git', 'coverage']);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      yield* walk(path);
    } else if (name.endsWith('.tla.ts')) {
      yield path;
    }
  }
}

const models = ROOTS.flatMap((root) =>
  existsSync(root) ? [...walk(root)] : [],
).sort();

if (models.length === 0) {
  console.log('No *.tla.ts files found under apps/ or packages/.');
  process.exit(0);
}

const binDir = resolve('node_modules', '.bin');
const tla =
  existsSync(join(binDir, process.platform === 'win32' ? 'tla.cmd' : 'tla'))
    ? join(binDir, process.platform === 'win32' ? 'tla.cmd' : 'tla')
    : 'tla';

let failed = 0;

for (const model of models) {
  console.log(`\n▶ tla ${model}`);
  const { status, error } = spawnSync(tla, [model], { stdio: 'inherit' });
  if (error) {
    console.error(`✗ ${model}: failed to run tla: ${error.message}`);
    failed += 1;
  } else if ((status ?? 1) !== 0) {
    console.error(`✗ ${model}: exit ${status}`);
    failed += 1;
  }
}

if (failed > 0) {
  console.error(`\n${failed}/${models.length} model(s) failed.`);
  process.exit(1);
}

console.log(`\n✓ ${models.length} model(s) checked, no violations.`);
