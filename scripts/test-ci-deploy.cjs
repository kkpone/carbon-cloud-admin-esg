const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const deployScript = path.resolve(__dirname, 'ci-deploy.sh');
function run(t, options = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carbon-ci-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  const mock = `#!/usr/bin/env bash
set -eu
command_name=$(basename "$0")
echo "$command_name $* HUSKY=\${HUSKY:-}" >> "$MOCK_LOG"
case "$command_name" in
  node)
    if [[ "$1" == --version ]]; then echo v22.19.0; exit 0; fi
    if [[ "$1" == scripts/install-ci.cjs ]]; then
      exec pnpm install --frozen-lockfile --prefer-offline --store-dir "$2"
    fi
    [[ "\${FAIL_STAGE:-}" != build ]] || exit 23
    mkdir -p build
    echo '<html>ready</html>' > build/index.html ;;
  pnpm)
    if [[ "$1" == --version ]]; then echo 8.15.9; exit 0; fi
    [[ "\${FAIL_STAGE:-}" != install ]] || exit 17 ;;
  tar) echo archive > "$3" ;;
  scp) [[ "\${FAIL_STAGE:-}" != upload ]] || exit 29 ;;
  ssh) [[ "\${FAIL_STAGE:-}" != deploy ]] || exit 31 ;;
  git) echo mock-commit ;;
esac
`;
  for (const name of ['node', 'pnpm', 'tar', 'scp', 'ssh', 'git']) {
    fs.writeFileSync(path.join(bin, name), mock, { mode: 0o755 });
  }
  const result = spawnSync(
    'bash',
    [
      deployScript,
      ...(options.args || [
        'origin/feat-iesg',
        'boss',
        'web-nginx-fe-test',
        'boss-a-test.carbonstop.com',
        'test',
        'test',
      ]),
    ],
    {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        CI_CACHE_DIR: path.join(dir, 'persistent-cache'),
        BUILD_METRICS_DIR: path.join(dir, 'metrics'),
        MOCK_LOG: path.join(dir, 'calls.log'),
        ...options.env,
      },
    },
  );
  return {
    ...result,
    calls: fs.existsSync(path.join(dir, 'calls.log'))
      ? fs.readFileSync(path.join(dir, 'calls.log'), 'utf8')
      : '',
    stages: fs.existsSync(path.join(dir, 'metrics/stages.tsv'))
      ? fs.readFileSync(path.join(dir, 'metrics/stages.tsv'), 'utf8')
      : '',
  };
}

test('installs frozen dependencies, records stages and preserves test deployment contract', t => {
  const result = run(t);
  assert.equal(result.status, 0, result.stderr);
  assert.match(
    result.calls,
    /pnpm install --frozen-lockfile --prefer-offline --store-dir .*persistent-cache/,
  );
  assert.match(result.calls, /pnpm install .*HUSKY=0/);
  assert.match(result.calls, /scripts\/build-metrics.cjs test/);
  assert.match(
    result.calls,
    /scp boss.tar.gz root@192.168.1.201:\/data\/history\/boss.boss-a-test.carbonstop.com.tar.gz/,
  );
  assert.match(
    result.calls,
    /deploy_host=web-nginx-fe-test tag=boss-a-test.carbonstop.com env=test/,
  );
  assert.match(result.stages, /install\t\d+\t0/);
  assert.match(result.stages, /deploy\t\d+\t0/);
});

for (const [stage, code, forbidden] of [
  ['install', 17, /node --max-old-space-size|tar |scp |ssh /],
  ['build', 23, /tar |scp |ssh /],
  ['upload', 29, /ssh /],
]) {
  test(`${stage} failure preserves exit code and prevents later stages`, t => {
    const result = run(t, { env: { FAIL_STAGE: stage } });
    assert.equal(result.status, code, result.stderr);
    assert.doesNotMatch(result.calls, forbidden);
    assert.match(result.stages, new RegExp(`${stage}\\t\\d+\\t${code}`));
  });
}

test('benchmark mode never uploads or deploys', t => {
  const result = run(t, { env: { CI_BUILD_ONLY: '1' } });
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.calls, /tar |scp |ssh /);
});

test('unsupported build script fails before installation', t => {
  const result = run(t, {
    args: ['tag', 'boss', 'host', 'example.com', 'test', 'unknown'],
  });
  assert.equal(result.status, 2);
  assert.equal(result.calls, '');
});

test('unsafe release identifiers fail before running remote commands', t => {
  const result = run(t, {
    args: ['tag;touch x', 'boss', 'host', 'example.com', 'prod', 'build'],
  });
  assert.equal(result.status, 2);
  assert.equal(result.calls, '');
});
