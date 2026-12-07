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
    plugins: [tsConfigPaths(), react(), ...devPlugins],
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
