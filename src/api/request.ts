/*
 * @@description:axios base 接口请求封装，通用处理
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2023-01-05 10:42:31
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 15:04:20
 */

import { message, Modal } from 'antd';
import axios, { AxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import CryptoJS from 'crypto-js';
import { cloneDeep, isNil } from 'lodash-es';
import qs from 'qs';

import { RouteMaps } from '@/router';

import store from '../store/index';
import { clearSideBarRoutes } from '../store/module/app';
import { logout } from '../store/module/user';
import { getToken } from '../utils/cookie';
import VerifyUtils from '../utils/verifty';

interface ResponseData<T = any> {
  rows?: any;
  total?: number;
  success?: boolean;
  detail?: string; // 退出才会有
  code: number;
  data: T;
  status: string; // 可能返回error
  msg: string;
  responseData?: string;
}

const keyStr = 'astop@092211&co2';
const AESKey = CryptoJS.enc.Utf8.parse(keyStr);
const AESOptions = {
  mode: CryptoJS.mode.ECB,
  padding: CryptoJS.pad.Pkcs7,
};

/**
 * @description 数据加密 aes
 * 接口数据加密后 key 统一为 requestData
 */
export const encrypt = (msg: string): string => {
  const srcs = CryptoJS.enc.Utf8.parse(msg);
  const result = CryptoJS.AES.encrypt(srcs, AESKey, AESOptions);
  const base64 = CryptoJS.enc.Base64;
  return result.ciphertext.toString(base64);
};

/**
 * @description 解密
 */
export const deCrypt = <T = string>(msg: string): T => {
  const de = CryptoJS.AES.decrypt(msg, AESKey, AESOptions);

  // eslint-disable-next-line
  // @ts-ignore
  return CryptoJS.enc.Utf8.stringify(de);
};

enum CodeType {
  success = 200,
}

const noAuthorUrl = ['/management/system/enum/factorLabelTypeTree_trans'];
// 添加请求拦截器
axios.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    // 获取用户token，用于校验
    /* eslint-disable  no-param-reassign */
    if (getToken() && !noAuthorUrl.includes(config.url)) {
      const token = `${getToken()}`;
      // eslint-disable-next-line
      // config.headers.Authorization = token;
      config.headers = { ...config.headers, Authorization: token };
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// 添加响应拦截器，拦截登录过期或者没有权限

axios.interceptors.response.use(
  (response: AxiosResponse<ResponseData>) => {
    const data = response?.data;

    if (
      typeof response.data?.responseData === 'string' &&
      response.data.responseData.length > 0
    ) {
      let deCryptoDataString = deCrypt<string>(response.data.responseData);
      try {
        deCryptoDataString = JSON.parse(deCryptoDataString);
        // eslint-disable-next-line
      } catch {}

      response.data = {
        ...response.data,
        // @ts-ignore
        ...deCryptoDataString,
      };
    }

    if (data?.code === 401) {
      Modal.confirm({
        title: '系统提示',
        content: data.msg,
        okText: '重新登录',
        onOk() {
          store.dispatch(clearSideBarRoutes());
          store.dispatch(logout());
          window.location.href = `/react-ant-admin/system/login`;
        },
        onCancel() {},
      });
    }
    // 403
    if (data?.code === 403) {
      Modal.confirm({
        title: '系统提示',
        content: data.msg,
        okText: '确定',
        cancelButtonProps: { style: { display: 'none' } },
        onOk() {
          window.location.href = RouteMaps.home;
        },
        onCancel() {},
      });
    }
    // 403-结束
    if (data?.status === 'error') {
      VerifyUtils.get_msg(data.msg);
      return Promise.reject(response);
    }
    // @ts-ignore  根据后端接口随时调整
    if (data?.code === 500 || response?.code === 500) {
      // @ts-ignore
      // eslint-disable-next-line import/no-named-as-default-member
      VerifyUtils.Toast('error', data?.msg || data?.data || response?.msg);
      return Promise.reject(response);
    }
    if (data?.code === 201) {
      message.error(data.msg);
      return Promise.reject(response);
    }
    // 退出登录 接口返回的信息比较特殊 根据返回的参数进行拦截跳转
    if (data?.detail) {
      if (data.detail === 'Successfully logged out.') {
        return Promise.resolve(response);
      }
    }

    if (data?.data === 200 || data?.code === 200 || response.status === 200) {
      const targetData = cloneDeep(data);
      const { pageNum, pageSize } = response?.config?.params || {};
      /** 是否能够从 params 取到页码数据 */
      const hasPageInfo = !isNil(pageNum) && !isNil(pageSize);

      /**
       * 请求成功的情况下处理 data 数据。适用于后端返回的数据结构为 { code: 200, data: { rows: [], total: 0 } } 的情况
       * 转换成 { code: 200, data: { success: true, data: [], rows: [], total: 0 } }
       * 不污染其他字段，返回值有 data 的情况不做处理。没有页数信息的情况也不处理。
       * 适用于 procomponents 中的 table 组件, 参考： https://procomponents.ant.design/components#%E4%B8%8E%E7%BD%91%E7%BB%9C%E8%AF%B7%E6%B1%82%E5%BA%93%E9%85%8D%E7%BD%AE%E4%BD%BF%E7%94%A8
       */
      if (targetData.code === CodeType.success) {
        targetData.success = true;
        // 如果 data.data 为空，且 data.rows 不为空，且有分页信息，则将 data.rows 赋值给 data.data
        if (
          isNil(targetData.data) &&
          !isNil(data?.rows) &&
          Array.isArray(data?.rows) &&
          hasPageInfo
        ) {
          // 之前的页数含有的数据量
          const prePageNumbers = (pageNum - 1) * pageSize;
          targetData.data = data?.rows.map((item, index) => ({
            ...item,
            allIndex: prePageNumbers + index + 1,
          }));
        }
      }

      /**
       * 单独处理因子加密，防止data被转换成targetData
       */
      if (
        typeof response.data?.responseData === 'string' &&
        response.data.responseData.length > 0
      ) {
        return Promise.resolve(response);
      }

      return Promise.resolve({ ...response, data: targetData });
    }

    return Promise.reject(response);
  },
  error => {
    return Promise.reject(error);
  },
);

export const baseURL = import.meta.env.REACT_APP_API_URL;
// 统一发起请求的函数
export function request<T>(options: AxiosRequestConfig) {
  return axios.request<T>({
    baseURL,
    ...options,
    paramsSerializer:
      options.method?.toUpperCase() === 'GET'
        ? params => qs.stringify(params, { arrayFormat: 'repeat' })
        : undefined,
  });
}
export function Qrequest<T>(options: AxiosRequestConfig) {
  return axios.request<T>({
    ...options,
    baseURL: `${import.meta.env.REACT_APP_API_URL}/reprocessedPlastic`,
  });
}
export function QBossrequest<T>(options: AxiosRequestConfig) {
  return axios.request<T>({
    ...options,
    baseURL,
  });
}
export function wenborequest<T>(options: AxiosRequestConfig) {
  return axios.request<T>({
    ...options,
    baseURL: import.meta.env.REACT_APP_API_URL_PYTHON,
  });
}
