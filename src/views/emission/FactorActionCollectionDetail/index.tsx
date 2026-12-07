/*
 * @@description:白盒监控明细
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 18:10:36
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-16 11:34:47
 */

import { Card } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useHistory } from 'react-router-dom';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchFormUtil from '@/components/SearchForm';
import style from './index.module.less';
import { IconFont } from '@/components/IconFont';
import { Table } from '@/components/Table';
import { factorCollectDetailColumns } from './utils/columns';
import { RouteMaps } from '@/router';

const FactorActionCollectionDetail = () => {
  const history = useHistory();
  const [form] = useForm();
  return (
    <div className={style.wrapper}>
      <Card className={style.card}>
        <SearchFormUtil
          buttonClass={style.formItem}
          antdFormProps={{ form, className: style.form, layout: 'inline' }}
          formItems={[
            formItemInitType('select', '产品：', 'product', false, {
              placeholder: '请选择',
              col: 8,
            }),

            formItemInputSchema({
              label: '组织名称：',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInputSchema({
              label: '组织编码：',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInputSchema({
              label: '初始化搜索词：',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInitType('dateRange', '时间范围：', 'product', false, {
              placeholder: '请选择',
            }),
          ].map(item => ({
            ...item,
            className: style.formItem,
            style: { marginBottom: 14 },
          }))}
          searchSub={() => {}}
        />
      </Card>
      <Card className={style.bottomCard}>
        <div className={style.tableActions}>
          <h3>白盒监控明细</h3>
          <div className={style.mainActions}>
            <div
              className={style.actionItem}
              onClick={() => {
                history.push(RouteMaps.factorActionCollectionDetailSearchWord);
              }}
            >
              <IconFont
                className={style.icon}
                type='icon-icon-zhakanxiangqing'
              />
              搜索词统计
            </div>
            <div
              className={style.actionItem}
              onClick={() => {
                history.push(
                  RouteMaps.factorActionCollectionDetailFactorStatics,
                );
              }}
            >
              <IconFont className={style.icon} type='icon-icon-shujugailan-3' />
              因子统计
            </div>
            <div className={style.actionItem}>
              <IconFont className={style.icon} type='icon-icon-piliangdaoru' />
              导出
            </div>
          </div>
        </div>
        <Table
          // @ts-ignore
          fetchApi={() => {}}
          columns={factorCollectDetailColumns()}
          scroll={{ x: 'auto' }}
        />
      </Card>
    </div>
  );
};
export default FactorActionCollectionDetail;
