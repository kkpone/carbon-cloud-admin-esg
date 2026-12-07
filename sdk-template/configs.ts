/*
 * @@description: 配置目录
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-29 15:33:24
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-18 15:48:50
 */
/**
 * @usage
 * 1. pnpm install swaggie ts-node lodash --save-dev
 * 2. package.json add script
 */
const path = require('path');

const basePath = path.join(__dirname, '../../src/sdks/');

export default {
  /** api 生成的文件夹根目录 */
  basePath,
  /** 模版文件目录 */
  templatePath: path.join(__dirname, '../axios-ts/'),
  /** swagger json 文件的位置 */
  swaggerJsonUrls: ['https://operation-dev.carbonstop.net/v3/api-docs'],
  /** 需要替换的接口文件地址，eg.  baseURL: `${process.env.REACT_APP_API_URL}`,  */
  baseUrlReplaceString: 'baseURL: `${process.env.REACT_APP_API_URL}`,',
  /** 不要动 */
  matchFile: '.ts',
};
