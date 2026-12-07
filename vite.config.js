/*
 * @@description: vite config
 *  向下兼容插件 https://github.com/vitejs/vite/tree/main/packages/plugin-legacy
 */
import { defineConfig } from 'vite';
const path = require('path');
import react from '@vitejs/plugin-react-swc';
import tsConfigPaths from 'vite-tsconfig-paths';
import tsAlias from './tsconfig.path.json';

const isProduction = process.env.NODE_ENV === 'production' ? true : false;
const outDir = path.resolve(__dirname, './build');

const isPre = process.argv.some(
  (arg, i) => arg === '--mode' && process.argv[i + 1] === 'pre',
);

export default defineConfig(async env => {
  const mode = env.mode || 'dev';
  // Avoid loading the inspector's compiler dependencies for deployment builds.
  const devPlugins = [];
  if (env.command === 'serve') {
    const [{ default: checker }, { codeInspectorPlugin }] = await Promise.all([
      import('vite-plugin-checker'),
      import('code-inspector-plugin'),
    ]);
    devPlugins.push(
      checker({ terminal: true, enableBuild: false }),
      codeInspectorPlugin({ bundler: 'vite', editor: 'code' }),
    );
  }
  const stubSubmodulePlugin = {
    name: 'stub-missing-carbon-footprint-submodule',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source.includes('subModules/CarbonFootprintModel')) {
        return '\0virtual-carbon-footprint-stub:' + encodeURIComponent(source) + '::' + encodeURIComponent(importer || '');
      }
      return null;
    },
    load(id) {
      if (!id.startsWith('\0virtual-carbon-footprint-stub:')) {
        return null;
      }
      const fs = require('fs');
      const payload = id.slice('\0virtual-carbon-footprint-stub:'.length);
      const [encSrc, encImporter] = payload.split('::');
      const source = decodeURIComponent(encSrc || '');
      const importer = decodeURIComponent(encImporter || '');
      const names = new Set();
      if (importer && fs.existsSync(importer)) {
        const code = fs.readFileSync(importer, 'utf8');
        const escaped = source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('import\\s+(?:type\\s+)?\\{([^}]*)\\}\\s+from\\s+[\'\"]' + escaped + '[\'\"]', 'g');
        let m;
        while ((m = re.exec(code))) {
          m[1].split(',').forEach(part => {
            const cleaned = part.replace(/\/\/.*$/gm, '').trim();
            if (!cleaned) return;
            const orig = cleaned.split(/\s+as\s+/)[0].replace(/^type\s+/, '').trim();
            if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(orig)) names.add(orig);
          });
        }
      }
      const lines = ['const noop = () => null;', 'export default noop;'];
      for (const name of names) {
        if (/^[A-Z0-9_]+$/.test(name)) {
          lines.push('export const ' + name + ' = {};');
        } else {
          lines.push('export const ' + name + ' = noop;');
        }
      }
      return lines.join('\n');
    },
  };
  return {
    base: process.env.VITE_BASE_URL || '/',
    mode,
    build: {
      manifest: true,
      outDir,
      target: ['es2019'],
      sourcemap: false,
      minify: !(isProduction || isPre) ? false : 'esbuild',
      reportCompressedSize: false,
      emptyOutDir: true,
      rollupOptions: {
        external: ['antd/es/time-picker/style'],
        output: {
          experimentalMinChunkSize: 40 * 1024,
        },
      },
    },
    optimizeDeps: {
      exclude: ['antd/es/time-picker/style'],
    },
    assetsInclude: [path.resolve(__dirname, './public')],
    server: {
      /** https://cn.vitejs.dev/config/server-options.html#server-https */
      host: '0.0.0.0',
      port: 3003,
      watch: true,
      hmr: true,
      open: true,
    },
    resolve: {
      alias: [
        {
          find: 'antd/es/time-picker/style',
          replacement: '',
        },
        {
          find: /^~/,
          replacement: '',
        },
        ...Object.entries(tsAlias.compilerOptions.paths).map(([key, value]) => {
          const r = {
            find: new RegExp(`${key.slice(0, -1)}`),
            replacement: path.join(__dirname, value[0].slice(0, -1)),
          };
          return r;
        }),
      ],
    },
    css: {
      devSourcemap: true,
      modules: {
        /** 'global' | 'local' */
        scopeBehaviour: 'local',
        generateScopedName: '[name]_[local]_[contenthash:base64:6]',
      },
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          modifyVars: {
            hack: `true; @import "./src/styles/var.less";`,
          },
        },
      },
    },
    envPrefix: 'REACT_APP',
    plugins: [stubSubmodulePlugin, tsConfigPaths(), react(), ...devPlugins],
    define: {
      'process.env.NODE_ENV': `'${process.env.NODE_ENV}'`,
    },
    compilerOptions: {
      types: ['vitest/globals'], // Add this line
    },
    include: ['./src'],
    logLevel: isPre || isProduction ? 'silent' : 'info',
    appType: 'spa',
    clearScreen: false,
  };
});
