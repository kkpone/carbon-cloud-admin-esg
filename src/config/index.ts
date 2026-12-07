/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-02-24 16:50:43
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-02-16 20:18:01
 */
export interface Config {
  BASENAME?: string;

  SUCCESS_CODE: number;

  LOGIN_EXPIRE: number;

  API_URL: string;

  TOKEN_KEY: string;

  layout: 'side' | 'top';

  theme: 'dark' | 'light';

  fixedHeader: boolean;

  contentWidth: 'fluid' | 'fixed';

  colorWeak: boolean;

  title: string;

  logo?: string;
}

const viteBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

const AdminConfig: Config = {
  // react-router basename
  BASENAME: viteBase,

  // 请求成功状态码
  SUCCESS_CODE: 200,

  // 登录过期，或者未登录
  LOGIN_EXPIRE: 400,

  // 统一请求地址
  API_URL: '/api/v1/',

  // 本地存储token 的key
  TOKEN_KEY: 'Admin_Token_key',

  // 默认菜单栏位置
  layout: 'side',

  // 默认主题颜色
  theme: 'dark',

  // 是否固定头部
  fixedHeader: true,

  // 固定宽度或者流式宽度
  contentWidth: 'fixed',

  // 是否开启色弱模式
  colorWeak: false,

  // 项目名称
  title: '运营平台',

  // logo
};

export default AdminConfig;
