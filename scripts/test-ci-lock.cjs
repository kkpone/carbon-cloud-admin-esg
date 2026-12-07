const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const yaml = require('yaml');
const { convert } = require('./generate-ci-lock.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('generated legacy graph retains every resolution, peer context and dependency edge', () => {
  const modern = yaml.parse(read('pnpm-lock.yaml'));
  const legacy = yaml.parse(read('scripts/ci/pnpm-lock.yaml'));
  assert.deepEqual(
    legacy,
    convert(
      modern,
      yaml.parse(read('pnpm-workspace.yaml')),
      JSON.parse(read('package.json')),
    ),
  );
  assert.equal(
    Object.keys(legacy.packages).length,
    Object.keys(modern.snapshots).length,
  );
  const valid = (name, ref) =>
    assert(
      legacy.packages[ref.startsWith('/') ? ref : `/${name}/${ref}`],
      `${name} ${ref}`,
    );
  for (const field of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
  ]) {
    for (const [name, ref] of Object.entries(legacy[field] || {}))
      valid(name, ref);
    for (const pkg of Object.values(legacy.packages))
      for (const [name, ref] of Object.entries(pkg[field] || {}))
        valid(name, ref);
  }
  assert.equal(legacy.packages['/esbuild/0.18.20'].requiresBuild, true);
  assert.equal(legacy.packages['/@swc/core/1.6.7'].requiresBuild, true);
});

for (const scenario of [
  'success',
  'install-failure',
  'manifest-mismatch',
  'lock-mutation',
]) {
  test(`legacy installer: ${scenario}, canonical lock always restored`, t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carbon-lock-test-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    fs.mkdirSync(path.join(dir, 'scripts/ci'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'bin'));
    const files = {
      'package.json': '{}',
      'pnpm-lock.yaml': 'lockfileVersion: 9.0\n',
      'pnpm-workspace.yaml': '{}',
      'scripts/ci/pnpm-lock.yaml': 'lockfileVersion: 5.3\n',
    };
    for (const [file, value] of Object.entries(files))
      fs.writeFileSync(path.join(dir, file), value);
    fs.writeFileSync(
      path.join(dir, 'scripts/ci/lock-hashes.json'),
      JSON.stringify(
        Object.fromEntries(
          Object.entries(files).map(([file, value]) => [
            file,
            crypto.createHash('sha256').update(value).digest('hex'),
          ]),
        ),
      ),
    );
    fs.writeFileSync(
      path.join(dir, 'bin/pnpm'),
      `#!/usr/bin/env bash
set -eu
echo "$*" > calls
grep -q '5.3' pnpm-lock.yaml
${scenario === 'lock-mutation' ? 'echo changed >> pnpm-lock.yaml' : ':'}
exit ${scenario === 'install-failure' ? 17 : 0}
`,
      { mode: 0o755 },
    );
    if (scenario === 'manifest-mismatch')
      fs.writeFileSync(path.join(dir, 'package.json'), '{"changed":true}');
    const result = spawnSync(
      process.execPath,
      [path.join(root, 'scripts/install-ci.cjs'), path.join(dir, 'store')],
      {
        cwd: dir,
        encoding: 'utf8',
        env: {
          ...process.env,
          PATH: `${dir}/bin:${process.env.PATH}`,
          CI_PNPM_VERSION: '6.31.0',
        },
      },
    );
    assert.equal(
      result.status,
      scenario === 'success' ? 0 : scenario === 'install-failure' ? 17 : 1,
      result.stderr,
    );
    assert.equal(
      fs.readFileSync(path.join(dir, 'pnpm-lock.yaml'), 'utf8'),
      files['pnpm-lock.yaml'],
    );
    if (scenario === 'manifest-mismatch')
      assert(!fs.existsSync(path.join(dir, 'calls')));
    else
      assert.match(
        fs.readFileSync(path.join(dir, 'calls'), 'utf8'),
        /install --frozen-lockfile --prefer-offline --store-dir/,
      );
  });
}
