/*
 * @@description:白盒监控 因子统计 明细
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 18:10:36
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-16 12:04:36
 */

import { Card } from 'antd';
import { useForm } from 'antd/es/form/Form';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchFormUtil from '@/components/SearchForm';
import style from '../index.module.less';
import { IconFont } from '@/components/IconFont';
import { Table } from '@/components/Table';
import { factorStatics } from '../utils/columns';

const FactorStatics = () => {
  const [form] = useForm();
  return (
    <div className={style.wrapper}>
      <Card className={style.card}>
        <SearchFormUtil
          buttonClass={style.formItem}
          antdFormProps={{ form, className: style.form, layout: 'inline' }}
          formItems={[
            formItemInputSchema({
              label: '因子名称',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInputSchema({
              label: '因子id',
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
          <h3>因子统计</h3>
          <div className={style.mainActions}>
            <div className={style.actionItem}>
              <IconFont className={style.icon} type='icon-icon-piliangdaoru' />
              导出
            </div>
          </div>
        </div>
        <Table
          // @ts-ignore
          fetchApi={() => {}}
          columns={factorStatics()}
          scroll={{ x: 'auto' }}
        />
      </Card>
    </div>
  );
};
export default FactorStatics;
