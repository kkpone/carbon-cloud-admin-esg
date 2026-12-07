const CracoLessPlugin = require('craco-less');
const CracoAlias = require('craco-alias');

console.log(
  (process.env.NODE_ENV = process.env.REACT_APP_ENV || 'development'),
);

module.exports = {
  plugins: [
    {
      plugin: CracoLessPlugin,
      options: {
        lessLoaderOptions: {
          lessOptions: {
            modifyVars: {
              '@primary-color': '#09C199',
              '@border-radius-base': '4px',
            }, // 修改这里的颜色即可
            javascriptEnabled: true,
          },
        },
      },
    },
    {
      plugin: CracoAlias,
      options: {
        source: 'tsconfig',
        baseUrl: './',
        tsConfigPath: './tsconfig.path.json',
      },
    },
  ],
};
