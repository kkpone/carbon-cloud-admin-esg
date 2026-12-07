#!/usr/bin/env node
// Build through the existing Vite config; diagnostics are written outside build/.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { performance } = require('node:perf_hooks');

const modes = new Set(['test', 'dev', 'pre', 'production']);
const mode = process.argv[2] || 'production';
const chunkSize = process.env.BUILD_MIN_CHUNK_SIZE;
if (chunkSize !== undefined && !/^\d+$/.test(chunkSize)) {
  throw new Error(
    'BUILD_MIN_CHUNK_SIZE must be a non-negative integer (benchmark only)',
  );
}
if (!modes.has(mode)) {
  console.error(
    'Usage: node scripts/build-metrics.cjs test|dev|pre|production [outDir]',
  );
  process.exit(2);
}
process.env.NODE_ENV = ['pre', 'production'].includes(mode)
  ? 'production'
  : 'development';
const started = performance.now();
const metrics = {
  mode,
  node: process.version,
  vite: require('vite/package.json').version,
  platform: `${process.platform}-${process.arch}`,
  timingsMs: {},
  chunkSizeExperiment: chunkSize === undefined ? null : Number(chunkSize),
};
try {
  metrics.commit = execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
  metrics.submodules = execFileSync(
    'git',
    ['submodule', 'status', '--recursive'],
    { encoding: 'utf8' },
  ).trim();
} catch {
  // Builds from source archives have no Git metadata.
}
let transformStarted;
const diagnostics = {
  name: 'build-metrics',
  configResolved(config) {
    metrics.config = {
      target: config.build.target,
      minify: config.build.minify,
      base: config.base,
      envPrefix: config.envPrefix,
      nodeEnv: process.env.NODE_ENV,
      apiUrl: config.env.REACT_APP_API_URL,
    };
    if (process.env.BUILD_PROFILE_PLUGINS !== '1') return;
    metrics.pluginHooks = {};
    for (const plugin of config.plugins) {
      if (plugin.name === 'build-metrics') continue;
      for (const name of ['resolveId', 'load', 'transform', 'renderChunk']) {
        const hook = plugin[name];
        const handler = typeof hook === 'function' ? hook : hook?.handler;
        if (!handler) continue;
        const record = (metrics.pluginHooks[`${plugin.name}:${name}`] ||= {
          calls: 0,
          elapsedMs: 0,
        });
        const wrapped = function (...args) {
          const start = performance.now();
          const finish = () => {
            record.calls += 1;
            record.elapsedMs += performance.now() - start;
          };
          let result;
          try {
            result = handler.apply(this, args);
          } catch (error) {
            finish();
            throw error;
          }
          if (result && typeof result.then === 'function')
            return result.finally(finish);
          finish();
          return result;
        };
        plugin[name] =
          typeof hook === 'function' ? wrapped : { ...hook, handler: wrapped };
      }
    }
  },
  buildStart() {
    transformStarted = performance.now();
    metrics.timingsMs.config = transformStarted - started;
  },
  buildEnd(error) {
    metrics.timingsMs.transform = performance.now() - transformStarted;
    if (error) return;
    const packages = {};
    const ids = [...this.getModuleIds()];
    metrics.modules = ids.length;
    for (const id of ids) {
      const match = id.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)/);
      const name = match ? match[1] : 'application';
      packages[name] = (packages[name] || 0) + 1;
    }
    metrics.topPackages = Object.entries(packages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20);
  },
  generateBundle() {
    metrics.timingsMs.render =
      performance.now() - transformStarted - metrics.timingsMs.transform;
  },
  writeBundle(_, bundle) {
    metrics.assets = {
      files: Object.keys(bundle).length,
      jsBytes: 0,
      cssBytes: 0,
    };
    for (const output of Object.values(bundle)) {
      if (output.type === 'chunk')
        metrics.assets.jsBytes += Buffer.byteLength(output.code);
      else if (output.fileName.endsWith('.css'))
        metrics.assets.cssBytes += Buffer.byteLength(output.source);
    }
  },
};

(async () => {
  let failed = false;
  try {
    await require('vite').build({
      mode,
      logLevel: 'info',
      plugins: [diagnostics],
      build: {
        ...(process.argv[3] ? { outDir: path.resolve(process.argv[3]) } : {}),
        ...(chunkSize === undefined
          ? {}
          : {
              rollupOptions: {
                output: { experimentalMinChunkSize: Number(chunkSize) },
              },
            }),
      },
    });
    metrics.status = 'success';
  } catch (error) {
    failed = true;
    metrics.status = 'failed';
    metrics.error = error.message;
    console.error(error);
  } finally {
    metrics.timingsMs.total = performance.now() - started;
    metrics.maxRssKiB = process.resourceUsage().maxRSS;
    const dir = path.resolve(process.env.BUILD_METRICS_DIR || '.build-metrics');
    fs.mkdirSync(dir, { recursive: true });
    const filename = path.join(
      dir,
      `${mode}-${Date.now()}-${process.pid}.json`,
    );
    fs.writeFileSync(filename, `${JSON.stringify(metrics, null, 2)}\n`);
    console.log(`[build-metrics] ${filename}`);
    process.exitCode = failed ? 1 : 0;
  }
})();
