/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-22 11:12:30
 */
import { InputProps } from 'antd';
import { Rule } from 'antd/lib/form';
import { ReactNode } from 'react';
import { FromItemProps, SearchFormTypes } from './type';

/**
 * 表单初始化中有些自定义属性和参数
 */
export const formPropsInit = () => ({
  preserve: false,
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
});

/**
 * 初始化输入框的item，减少重复代码
 * @param label 描述
 * @param name 表单name
 * @param rules 默认不传递就是true
 * @returns 返回定义好的数据
 */
export type FormItemInputSchema = {
  label?: string | ReactNode;
  name: string;
  placeholder?: string;
  rules?: boolean;
  props?: InputProps;
  col?: number;
  rulesCustom?: Rule[];
};
export const formItemInputSchema = ({
  label,
  name,
  rules,
  props,
  placeholder,
  col,
  rulesCustom,
}: FormItemInputSchema): FromItemProps<'input'> => ({
  type: 'input',
  rules: !!rules,
  label,
  name,
  col,
  props: {
    allowClear: true,
    placeholder: placeholder || (typeof label === 'string' ? label : '请输入'),
    ...props,
  },
  rulesCustom,
});
export const formItemInitInput = (
  label: React.ReactNode,
  name: string,
  rules: boolean,
) => formItemInputSchema({ label, name, rules });

/**
 * 初始化类型减少重复的代码
 * @param type 当前的类型
 * @param label 描述
 * @param name 表单name
 * @param rules 是否限制类型
 * @returns 自定义的格式
 */
export const formItemInitType = (
  type: SearchFormTypes,
  label: React.ReactNode,
  name: string,
  rules: boolean,
  other?: Omit<FromItemProps<any>, 'type' | 'label' | 'name' | 'rules'>,
) => ({
  type,
  rules,
  label,
  name,
  ...other,
});

/**
 * 初始化输入框的item，减少重复代码
 * @param label 描述
 * @param name 表单name
 * @param rules 默认不传递就是true
 * @returns 返回定义好的数据
 */
export const formItemInitInputNumber = (
  label: string,
  name: string,
  rules: boolean,
): FromItemProps<any> => ({
  type: 'inputNumber',
  rules,
  label,
  name,
});

/**
 * 最大可输入字符的长度
 * @param maxLength 最大长度
 * @returns 返回自定义正则最大长度字符
 */
export const formRulesCustomMaxLength = (maxLength: number) => {
  const rules = [
    () => ({
      validator(_: any, value: string) {
        if (value && value.length > maxLength) {
          return Promise.reject(new Error(`最多${maxLength}个字符`));
        }
        return Promise.resolve();
      },
    }),
  ];
  return rules;
};

/**
 * 最大值判断
 * @param maxNumber 不能超过最大值
 * @returns 返回正则
 */
export const formRulesCustomMaxNumber = (maxNumber: number) => {
  const rules = [
    () => ({
      validator(_: any, value: number | string) {
        if (value && Number(value) > maxNumber) {
          return Promise.reject(new Error(`最大支持${maxNumber}`));
        }
        return Promise.resolve();
      },
    }),
  ];
  return rules;
};
