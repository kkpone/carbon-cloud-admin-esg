#!/usr/bin/env node
// Uses only Node built-ins, so it also works in a completely empty workspace.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const root = process.cwd();
const lockPath = path.join(root, 'pnpm-lock.yaml');
const original = fs.readFileSync(lockPath);
const version = process.env.CI_PNPM_VERSION;
if (!version || !/^(6|9|10|11|12)\./.test(version)) {
  throw new Error(
    `Unvalidated pnpm version: ${version}. CI uses 6.31.0; modern development uses lockfile v9.`,
  );
}
let status = 1;
try {
  const hashes = JSON.parse(
    fs.readFileSync(path.join(root, 'scripts/ci/lock-hashes.json'), 'utf8'),
  );
  for (const [file, expected] of Object.entries(hashes)) {
    const actual = crypto
      .createHash('sha256')
      .update(fs.readFileSync(path.join(root, file)))
      .digest('hex');
    if (actual !== expected)
      throw new Error(
        `${file} changed: run pnpm ci:lock and review both lockfiles before CI.`,
      );
  }
  if (version.startsWith('6.'))
    fs.copyFileSync(path.join(root, 'scripts/ci/pnpm-lock.yaml'), lockPath);
  const active = fs.readFileSync(lockPath);
  const result = spawnSync(
    'pnpm',
    [
      'install',
      '--frozen-lockfile',
      '--prefer-offline',
      '--store-dir',
      process.argv[2],
    ],
    { stdio: 'inherit', env: { ...process.env, HUSKY: '0' } },
  );
  if (result.error) throw result.error;
  if (!fs.readFileSync(lockPath).equals(active))
    throw new Error('Frozen install unexpectedly modified the lockfile');
  status = result.status === null ? 1 : result.status;
} catch (error) {
  console.error(`[install] ${error.message}`);
} finally {
  fs.writeFileSync(lockPath, original);
}
process.exitCode = status;
