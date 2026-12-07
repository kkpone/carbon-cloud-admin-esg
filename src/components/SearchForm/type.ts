/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-15 16:24:24
 */
import { FormProps } from 'antd/lib/form';
import { FromItemProps, FromItemTypeBack } from '../FormUtil/type';
/** 搜索表单的参数 */
export interface FromUtilSearchProps {
  /** Form 内置的参数 */
  antdFormProps: FormProps;
  /** 配置的default数据 */
  formItems: FromItemProps<keyof FromItemTypeBack>[];
  /** 触发搜索方法 */
  searchSub: () => void;
  /**  重置 */
  resetBack?: () => void;
  paddRight?: number | string;
  /** 外层容器类名 */
  wrapperClassName?: string;
  /** 是否保存搜索内容到URL中 */
  useSearch?: boolean;
  showReset?: boolean;
  /** 提交按钮的类名 */
  buttonClass?: string;
}
