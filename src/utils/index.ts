/*
 * @@description: 全局utils
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-28 18:01:15
 */

import { SelectProps } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { compact, isArray, toUpper } from 'lodash-es';
import { customAlphabet } from 'nanoid';
import { ReactNode } from 'react';

import { Dicts } from '@/views/emission/utils/index-type';
import { jsonrepair } from 'jsonrepair';

export const defaultPages = {
  pageNum: 1,
  pageSize: 10,
  total: 0,
};

/**
 * 将数组中的小写字符串全部转为大写
 * @param arr 字符串数组
 */
export const toUpperArr = (arr: string[]) => {
  return arr.map(data => {
    return toUpper(data);
  });
};

/**
 * 将数组中的字符串转换成大写，并合并数组包含大写和小写
 * @param arr 需要转换的数组
 */
export const toUpperAndLower = (arr: string[]) => {
  const toUpperData = toUpperArr(arr);
  return [...arr, ...toUpperData];
};

export const shakingObj = (obj: Record<any, any>) => {
  const o: Record<any, any> = {};
  const keys = Object.keys(obj);
  keys.forEach(key => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    if (obj[key]) o[key] = obj[key];
  });
  return o;
};
export const querystringToObject = <T = any>(): T => {
  let s = '';
  try {
    s = decodeURIComponent(window.location.search);
  } catch {
    return {} as unknown as T;
  }
  return Object.fromEntries(new URLSearchParams(s).entries()) as unknown as T;
};

export const genFormData = (obj: Record<any, any>) => {
  const fd = new FormData();
  const keys = Object.keys(obj);
  keys.forEach(key => {
    if (obj[key]) fd.append(key, obj[key]);
  });
  return fd;
};

export const combineClassName = (...classNames: (string | undefined)[]) =>
  compact(classNames).join(' ');

/**
 * 处理数字的保留位数
 * @param num 要处理的数字
 * @param fixNum 保留的小数位数
 */
export const sliceNumberEnd = (num: string | number, fixNum?: number) =>
  (+num).toFixed(fixNum ?? 2);

export const fixTableText = (str?: ReactNode, emptyShow?: ReactNode) =>
  str || emptyShow || '-';
// @ts-ignore
export const fixTableColumnsText = <T = any>(columns: ColumnsType<T>) => {
  return columns.map(column => ({
    ...column,

    render: (text: string, record: T, index: number) =>
      column?.render
        ? column.render(fixTableText(text), record, index)
        : fixTableText(text),
  }));
};

/**
 * 转换图片的 base64 到 blob
 */
export const base64ToBlob = (data: string) => {
  const rImageType = /data:(image\/.+);base64,/;
  let mimeString = '';
  let raw;
  let uInt8Array;
  let i;
  let rawLength: number | Iterable<number> = 0;

  raw = data.replace(rImageType, (header, imageType: string) => {
    mimeString = imageType;

    return '';
  });

  raw = atob(raw);
  rawLength = raw.length;
  uInt8Array = new Uint8Array(rawLength); // eslint-disable-line

  for (i = 0; i < rawLength; i += 1) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: mimeString });
};

// 将图片转为file
export const cutFile = (
  file: File,
  options?: { width: number; height: number },
): Promise<null | File> => {
  let sizeRate = 1;
  if (options) {
    sizeRate = options.width / options.height;
  }
  const img = document.createElement('img');
  const url = window.URL.createObjectURL(file);
  img.src = url;
  img.crossOrigin = 'anonymous';
  return new Promise(r => {
    const cvs = document.createElement('canvas');
    const ctx = cvs.getContext('2d');
    img.onload = () => {
      if (!ctx) {
        r(null);
        return;
      }
      const { width } = img;
      cvs.width = width;
      cvs.height = width / sizeRate;
      ctx.drawImage(img, 0, 0, cvs.width, cvs.height);

      const nameArr = url.split('/');
      const name = nameArr[nameArr.length - 1]?.includes('.')
        ? nameArr[nameArr.length - 1]
        : '1.jpg';

      const base64Data = cvs.toDataURL('image/jpg', 0.9);
      const blob = base64ToBlob(base64Data);
      r(blob && new File([blob], name, { type: 'image/jpg' }));
    };
  });
};

// 脱敏手机号
export const desensitizationPhoneNumber = (phoneNumber: string) =>
  `${phoneNumber.slice(0, 3)}****${phoneNumber.slice(7)}`;
// 手机号校验
export const checkSubmit = (val: string) => {
  const regTel =
    /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
  return regTel.test(val);
};

export const clearObject = (obj: Record<any, any>) => {
  Object.keys(obj).forEach(k => {
    if (obj[k] instanceof Object) {
      clearObject(obj[k]);
    } else {
      // eslint-disable-next-line no-param-reassign
      obj[k] = undefined;
    }
  });
};

/**
 * 对象数组去重
 * @param arr 要处理的数组
 * @param key 对比的key值
 */
export const removeRepeat = (arr: any, key: string) => {
  const map: Map<string, number> = new Map();
  if (isArray(arr)) {
    arr.forEach((item: any) => {
      if (!map.has(item[key])) {
        map.set(item[key], item);
      }
    });
    return Array.from(map.values());
  }
};
export const unique = <T>(arr: T[]) => {
  const arrMap = new Map();
  arr.forEach((element: T) => {
    if (!arrMap.has(element)) {
      arrMap.set(element, element);
    }
  });
  return arrMap.keys();
};

/**
 *
 * @param obj search 参数
 * @param keepOldSearch  是否保留原有的search字段 default FALSE 不保留
 */
export function updateUrl(obj?: Record<string, any>, keepOldSearch?: boolean) {
  const { search, pathname, hash } = window.location;
  let searchObj = new URLSearchParams(search);
  // 默认保留原有的search
  if (!obj || !keepOldSearch) searchObj = new URLSearchParams();
  Object.keys(obj || {}).forEach(key => {
    const value = obj?.[key] ?? '';
    if (typeof value === 'string' || typeof value === 'number')
      searchObj.set(key, `${value}`);
    else searchObj.set(key, JSON.stringify(value));
  });

  const searchStr = searchObj.toString() ? `?${searchObj.toString()}` : '';
  const newUrl = pathname + searchStr + hash;
  // 向当前url添加参数，没有历史记录
  window.history.replaceState(
    Object.fromEntries(searchObj.entries()),
    '',
    newUrl,
  );
}
export const getSearchParams = <SearchParams = Record<string, string>>() => {
  const search = new URLSearchParams(window.location.search);
  const result = Object.fromEntries(search.entries()) as SearchParams;

  return [result, search] as const;
};
/** 比较搜索值, 如果有不同返回 TRUE 只做一层浅比较 */
export const diffObject = <T = Record<string | number, any>>(
  obj1?: T,
  obj2?: T,
) => {
  if (obj1 === obj2) return false;
  if (obj1 === undefined || obj2 === undefined) return true;
  // @ts-ignore
  const keyNum = Object.keys(obj2).length;
  // @ts-ignore
  if (Object.keys(obj1).length !== keyNum) return true;

  // @ts-ignore
  return Object.keys(obj2).some(k => obj1[k] !== obj2[k]);
};

/**
 * 获取分享地址
 * @param accountId
 * @returns
 */
export const getSaaSAccountInfoUrl = (accountId?: number) => {
  if (!accountId) return '-';
  if (import.meta.env.REACT_APP_API_URL.includes('test')) {
    return `https://ccloud-test.carbonstop.com/carbonFootprint3/footprintAccount/share?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }

  if (import.meta.env.REACT_APP_API_URL.includes('dev')) {
    return `https://ccloud-dev.carbonstop.com/carbonFootprint3/footprintAccount/share?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }
  if (import.meta.env.REACT_APP_API_URL.includes('pre')) {
    return `https://ccloud-pre.carbonstop.com/carbonFootprint3/footprintAccount/share?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }
  return `https://ccloud.carbonstop.com/carbonFootprint3/footprintAccount/share?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
};

/**
 * 获取模型详情地址
 * @param accountId
 */
export const getSaaSModelInfoUrl = (accountId?: number) => {
  if (!accountId) return '-';
  if (import.meta.env.REACT_APP_API_URL.includes('test')) {
    return `https://ccloud-test.carbonstop.com/carbonFootprint3/footprintAccount/shareBossModel?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }

  if (import.meta.env.REACT_APP_API_URL.includes('dev')) {
    return `https://ccloud-dev.carbonstop.com/carbonFootprint3/footprintAccount/shareBossModel?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }
  if (import.meta.env.REACT_APP_API_URL.includes('pre')) {
    return `https://ccloud-pre.carbonstop.com/carbonFootprint3/footprintAccount/shareBossModel?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
  }
  return `https://ccloud.carbonstop.com/carbonFootprint3/footprintAccount/shareBossModel?accountId=${accountId}&listOrGraph=0&status=1&stepValue=1`;
};

/**
 * @description 将字典值改为select可用的option选项
 */
export const changeDicts2Options = (
  dicts?: Dicts[],
  changeshow?: { label?: keyof Dicts; value?: keyof Dicts },
): SelectProps<any>['options'] => {
  return (
    dicts?.map(d => ({
      ...d,
      label: String(changeshow?.label ? d[changeshow?.label] : d.dictLabel),
      value: String(changeshow?.value ? d[changeshow.value] : d.dictValue),
    })) || []
  );
};
/**
 * @description 向url拼接参数
 */
function updateQueryStringParameter(key: string, value: string | number) {
  const uri = window.location.href;
  if (typeof value === 'undefined') {
    return uri;
  }
  const re = new RegExp(`([?&])${key}=.*?(&|$)`, 'i');
  const separator = uri.indexOf('?') !== -1 ? '&' : '?';
  let result = '';
  if (uri?.match(re)) {
    result = uri.replace(re, `$1${key}=${value || ''}$2`);
  } else {
    result = `${uri}${separator}${key}=${value}`;
  }
  return result;
}

export function updateUrls(key: string, value: string | number) {
  const newUrl = updateQueryStringParameter(key, value);
  // 向当前url添加参数，没有历史记录
  window.history.replaceState(
    {
      path: newUrl,
    },
    '',
    newUrl,
  );
}

/** 权限点检查 */
export const checkPermissions = <T = any>(flag: string, data: T): T | null => {
  let permissions = [];
  try {
    permissions = JSON.parse(sessionStorage.getItem('role') as string);
    // eslint-disable-next-line no-empty
  } catch {}
  if (
    permissions?.some((item: { perms: string }) => item.perms.includes(flag))
  ) {
    return data;
  }
  return null;
};

/** 下载流文件, 默认type 为Excel */
export const downloadBlob = ({
  blob,
  type,
  name,
}: {
  blob: Blob;
  type?: string;
  name?: string;
}) => {
  const newblob = new Blob([blob], {
    type:
      type ||
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const objectUrl = URL.createObjectURL(newblob);

  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = name || `${+Date.now()}`;
  // 下面这个写法兼容火狐
  a.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      view: window,
    }),
  );
  window.URL.revokeObjectURL(objectUrl);
};

export const calcTextWidth = (
  value: string,
  font = 'normal 500 14px sans-serif',
) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.font = font;
  const { width } = context.measureText(value);
  return width;
};
/** 根据字号获取文字的宽度 默认fontsize：14、fontweight：500、fontfamily：sans-serif  */
export const calcTextWidthUseFontSize = (
  str: string,
  opts: { fontSize?: number; font?: string },
) => {
  if (!str) return 0;
  const fonts = opts.font || `normal 500 ${opts.fontSize || 14}px sans-serif`;
  return calcTextWidth(str, fonts);
};

export const nanoid = customAlphabet(
  'abcdefghijklmnopqrstuvwxyz0123456789',
  10,
);

export const tryParseJSON = (content: string) => {
  try {
    // 尝试找到JSON对象
    if (content.startsWith('```json')) {
      content = content.slice(7);
    }
    if (content.endsWith('```')) {
      content = content.slice(0, -3);
    }
    // const jsonMatch = content.match(/\{[\s\S]*\}/);
    const repairedJson = jsonrepair(content);
    return JSON.parse(repairedJson);
  } catch (error) {
    return null;
  }
};
