/*
 * @@description:表格上搜索的组件
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-19 11:32:08
 */

import { Button, Form } from 'antd';
import classnames from 'classnames';
import moment from 'dayjs';
import { useEffect, useMemo } from 'react';

import { getFormItem } from '../FormUtil/FormItemUtilItem';
import { IconFont } from '../IconFont';
import '../IconFont/iconfont.less';
import style from './index.module.less';
import { FromUtilSearchProps } from './type';
import { utilGetUrlParams } from './util';

const SearchFormUtil = (props: FromUtilSearchProps) => {
  const {
    antdFormProps,
    buttonClass,
    searchSub,
    resetBack,
    formItems,
    useSearch = true,
    showReset = true,
  } = props;
  /** 记录表单数据中是否含有日期组件 */
  const dateFormItem = useMemo(
    () => formItems.filter(f => ['date', 'dateRange'].includes(f.type)),
    [formItems],
  );
  /**
   * 获取路径上面的查询数据
   */
  const getUrlParams = () => {
    const urlSearch = utilGetUrlParams('search');
    if (urlSearch) {
      const paramsJSON: { [x: string]: string | number } =
        JSON.parse(urlSearch);
      dateFormItem.forEach(f => {
        if (f.type === 'date' && paramsJSON[f.name]) {
          const momentTime = moment(paramsJSON[f.name]);
          // @ts-ignore
          paramsJSON[f.name] = momentTime.isValid() ? momentTime : undefined;
        }
        if (f.type === 'dateRange' && paramsJSON[f.name]) {
          const momentTime = (paramsJSON[f.name] as unknown as string[]).map(
            t => moment(t),
          );

          // @ts-ignore
          paramsJSON[f.name] = momentTime.some(t => !t.isValid())
            ? undefined
            : momentTime;
        }
      });

      return paramsJSON;
    }
    return undefined;
  };

  /** 初始化 --- 获取路径上面的查询信息 */
  const initSearchParams = () => {
    const data = getUrlParams();
    if (!data) return;
    antdFormProps.form?.setFieldsValue(data);
  };
  /** 点击查询功能 */
  const doSearch = () => {
    if (useSearch) {
      /** 拿去连接上的分页参数 */
      const urlPage = new URLSearchParams(location.search).get('pageData');
      let urlParamsData = `?pageData=${urlPage}`;
      /** 拿去链接上的查询参数 */
      // const urlSearch = new URLSearchParams(location.search).get('search');
      /** 判断搜索输入框和表格是否都没有查询条件，优先级关系：先以searchParams的查询条件为最高 次之的是页面上的参数 */
      /** 只有不是重置的状态下才能进行链接拼接 */
      const values = antdFormProps.form?.getFieldsValue();
      urlParamsData = `${urlParamsData}&search=${JSON.stringify(values)}`;
      window.history.replaceState(null, '', urlParamsData);
    }
    searchSub();
  };

  /** 重置当前搜索条件 */
  const doReset = () => {
    /** 拿去连接上的分页参数 */
    const urlPage = new URLSearchParams(location.search).get('pageData');
    const urlParamsData = `?pageData=${urlPage}`;
    window.history.replaceState(null, '', urlParamsData);
    resetBack && resetBack();
  };
  /**
   * 初始化
   */
  const init = () => {
    initSearchParams();
  };

  useEffect(() => {
    init();
  }, []);

  return (
    <div className={classnames(props.wrapperClassName, style.wrapper)}>
      <Form {...antdFormProps}>
        {props.formItems.map(item => (
          <Form.Item
            style={item.noShow ? { display: 'none' } : {}}
            aria-label={item.name}
            className={classnames(item?.className, style.formItem)}
            label={item.label}
            key={item.name}
            name={item.name}
            rules={[
              {
                required: false,
              },
            ]}
          >
            {getFormItem({ item })}
          </Form.Item>
        ))}
        <div className={classnames(buttonClass, style.buttonWrapper)}>
          <Button
            style={{ marginRight: 10, padding: '0 11px' }}
            htmlType='submit'
            onClick={doSearch}
          >
            <IconFont type='icon-icon-zhaxun-1' className='search-box' />
            查询
          </Button>
          {showReset ? (
            <Form.Item>
              <Button
                className={style.reset_btn}
                onClick={doReset}
                htmlType='reset'
                style={{ padding: '0 11px' }}
                type='default'
              >
                <IconFont type='icon-icon-tongzhi-1' className='search-box' />
                重置
              </Button>
            </Form.Item>
          ) : (
            ''
          )}
        </div>
      </Form>
    </div>
  );
};

export default SearchFormUtil;
