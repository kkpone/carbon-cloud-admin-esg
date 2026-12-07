/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2023-01-05 18:21:50
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-07 15:58:32
 */
/**
 * @file 搜索组件
 */
import { SearchOutlined } from '@ant-design/icons';
import {
  Button,
  Input,
  Form,
  Select,
  DatePicker,
  FormInstance,
  Col,
  Cascader,
} from 'antd';
import { ButtonType } from 'antd/es/button/button';
import { Rule } from 'antd/lib/form';
import classNames from 'classnames';
import moment from 'dayjs';
import { memo, ReactElement, useEffect } from 'react';

import { querystringToObject } from '@/utils';

import style from './searchForm.module.less';

const { RangePicker } = DatePicker;
export interface SearchFormAction {
  name: string;
  type?: ButtonType;
}

export interface SearchFormItem {
  col?: number;
  xxlCol?: number;
  /**
   * formItems name
   */
  name: string;
  /**
   * formItems label
   */
  label: string;
  /**
   * 渲染到具体表单上的类名
   */
  className?: string;
  placeholder?: string;
  rules?: Rule[];
  render?: ReactElement;
  maxLength?: number;
  showSearch?: boolean;
  props?: any;
  colon?: boolean;
  type?:
    | 'Cascader'
    | 'input'
    | 'Input'
    | 'select'
    | 'Select'
    | 'selectTimck'
    | 'DatePicker';
  /**
   * select 框的参数
   */
  searchOptionData?: {
    label?: string;
    value?: string | number;
    dictLabel?: string;
    dictValue?: string;
  }[];
  selecData?: string;
  onChange?: (...args: any[]) => void;
  /** 初始值 会透传给 form.item */
  initialValue?: unknown;
}

export interface SearchFormProps<T = any> {
  formList: SearchFormItem[];
  secondaryFormList?: SearchFormItem[];
  form?: FormInstance;
  initialValues?: Record<string, any>;
  getForm?: () => (f: FormInstance<T>) => void;
  onSearch: (values: T) => void;
  actions?: SearchFormAction[];
  onClick?: (index: number) => void;
  showLabel?: boolean;
  searchOptionData?: string[];
  ref?: any;
  visible?: boolean;
  className?: string;
  momentValueTypeNames?: string[];
}

function SearchForm({ getForm, ...props }: SearchFormProps) {
  const { className, secondaryFormList, momentValueTypeNames } = props;
  const [scopeForm] = Form.useForm();
  const form = props.form ?? scopeForm;
  getForm?.()?.(form);
  const reset = () => {
    form.resetFields();
    props.onSearch({});
  };
  useEffect(() => {
    reset();
  }, [props.visible]);
  // 设置默认值
  const setDefauleValue = () => {
    form.setFieldsValue({
      ...form.getFieldsValue(true),
      auditStatus: '0',
    });
  };
  useEffect(() => {
    if (window.location.pathname === '/emission-factor/examine') {
      setDefauleValue();
    }

    if (window.location.pathname === '/emission-factor/source') {
      form.setFieldsValue({
        ...form.getFieldsValue(true),
      });
    }

    const searchObj = querystringToObject<any>();

    Object.keys(searchObj).forEach(key => {
      if (momentValueTypeNames?.includes(key) && searchObj[key]) {
        Object.assign(searchObj, {
          [key]: moment(searchObj[key]),
        });
      }

      if (searchObj[key] === '') {
        delete searchObj[key];
      }
    });
    Object.keys(searchObj).length &&
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        ...searchObj,
        unit:
          window.location.pathname === '/emission-factor/library' &&
          searchObj?.unit &&
          JSON.parse(searchObj?.unit),
      });
  }, []);

  const onSearch = async () => {
    await form.validateFields().then(res => {
      props.onSearch(res);
    });
  };
  const renderFromDom = (item: SearchFormItem) => {
    if (item.render) {
      return item.render;
    }
    if (item.type?.toLowerCase() === 'select') {
      return (
        <Select
          className={item?.className}
          allowClear
          placeholder={item.placeholder ?? '请选择'}
          onChange={item?.onChange}
          aria-label={item.name}
          {...item?.props}
          popupClassName={`search-form-select-${item.name}`}
          style={{ width: '100%' }}
          // @ts-ignore
          options={
            props?.searchOptionData
              ? props?.searchOptionData.map(it => ({ label: it, value: it }))
              : item?.searchOptionData?.map(it => ({
                  value:
                    it?.value !== undefined
                      ? it.value
                      : it?.dictValue || it.dictLabel,
                  label: it?.label || it.dictLabel,
                }))
          }
        />
      );
    }
    if (item.type === 'selectTimck') {
      return (
        <RangePicker
          format='YYYY-MM-DD'
          aria-label={item.name}
          className={item?.className}
          onChange={item.onChange}
        />
      );
    }
    if (item.type === 'DatePicker') {
      return (
        <DatePicker
          format='YYYY'
          style={{ width: '100%' }}
          picker='year'
          disabledDate={current => {
            return current.isAfter(Date.now());
          }}
          onChange={item?.onChange}
        />
      );
    }
    if (item.type === 'Cascader') {
      return (
        <Cascader
          style={{ width: '100%' }}
          fieldNames={{
            label: 'unitNames',
            value: 'unitNames',
            children: 'distributeValues',
          }}
          placeholder='请选择'
          {...item?.props}
        />
      );
    }
    return (
      <Input
        maxLength={item?.maxLength}
        className={item?.className}
        aria-label={item.name}
        placeholder={item.placeholder || '请输入'}
        onChange={item?.onChange}
      />
    );
  };
  return (
    <Form
      className={classNames('layout__search', style.formWrapper, className)}
      form={form}
      layout='inline'
      onFinish={onSearch}
      colon={false}
      initialValues={props.initialValues}
    >
      {props.formList.map((item: SearchFormItem) => (
        <Col
          xxl={item?.xxlCol ?? 6}
          md={8}
          xl={item?.col || 8}
          key={`${item.name}Search`}
          style={{
            paddingRight: '0',
          }}
        >
          <Form.Item
            label={props.showLabel !== false && item.label ? item.label : ''}
            key={item.name}
            name={item.name}
            rules={item.rules}
            initialValue={item.initialValue}
          >
            {renderFromDom(item)}
          </Form.Item>
        </Col>
      ))}
      <div className={style.buttonGroup}>
        <Form.Item>
          <Button
            aria-label='search-form-search'
            htmlType='submit'
            type='default'
          >
            <SearchOutlined />
            查询
          </Button>
        </Form.Item>

        <Form.Item>
          <Button
            aria-label='search-form-reset'
            htmlType='reset'
            onClick={reset}
          >
            重置
          </Button>
        </Form.Item>
        {props.actions?.map((action: SearchFormAction, index: number) => (
          <Form.Item key={action.name}>
            <Button
              aria-label={action.name}
              type={action.type}
              onClick={() => props?.onClick?.(index)}
            >
              {action.name}
            </Button>
          </Form.Item>
        ))}
      </div>
      <div className={style.secondarySearch}>
        {secondaryFormList instanceof Array &&
          secondaryFormList.map(item => (
            <Col
              xxl={4}
              md={6}
              xl={item?.col || 6}
              key={`${item.name}Search`}
              style={{
                paddingRight: '0',
              }}
            >
              <Form.Item
                label={
                  props.showLabel !== false && item.label ? item.label : ''
                }
                key={item.name}
                name={item.name}
                rules={item.rules}
              >
                {renderFromDom({
                  ...item,
                  props: {
                    ...(item.props || {}),
                    onChange: (...args: unknown[]) => {
                      if (typeof item.props?.onChange === 'function') {
                        item.props.onChange(...args);
                      }
                      Promise.resolve().then(onSearch);
                    },
                  },
                  onChange: (...args) => {
                    if (typeof item.onChange === 'function') {
                      item.onChange(...args);
                    }
                    Promise.resolve().then(onSearch);
                  },
                })}
              </Form.Item>
            </Col>
          ))}
      </div>
    </Form>
  );
}

export default memo(SearchForm);
