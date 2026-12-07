/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2023-01-05 10:42:31
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 17:08:27
 */
declare module '*.module.less' {
  const style: Record<string, string>;
  export default style;
}
declare module 'braft-util';

declare module '*.css';
declare module '*.less';
declare module '*.png';
declare module '*.md';
declare module '*.svg' {
  const content: string;
  export default content;
}

interface ImportMeta {
  env: {
    REACT_APP_API_URL: string;
    REACT_APP_SAAS_REQ_URL: string;
    REACT_APP_API_URL_PYTHON: string;
    REACT_APP_API_URL_OSS: string;
    MODE: string;
    NODE_ENV: string;
    PUBLIC_URL: string;
    REACT_APP_WPS_API_URL: string;
    REACT_APP_WPS_APP_ID: string;
  };
}
