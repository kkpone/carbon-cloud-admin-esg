/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2023-01-05 18:58:00
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-16 10:57:19
 */
import { Select, Modal, Form, InputNumber } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { Dispatch, SetStateAction } from 'react';
import { Button } from '@/components/Button';
import style from '../index.module.less';
import { IconFont } from '@/components/IconFont';
import { Dicts } from '@/views/emission/utils/index-type';
import { SortConfing } from './types';
import { Institution } from '../component/institution';

export const columns = <T extends SortConfing>({
  setDataSource,
  weightDicts,
  dataSource,
  companyId,
}: {
  companyId: number;
  dataSource: SortConfing[];
  weightDicts: Dicts[];
  setDataSource: Dispatch<SetStateAction<SortConfing[]>>;
}): ColumnsType<T> => {
  return [
    {
      dataIndex: 'type',
      title: '标签选择',
      render(val, _, index) {
        // 发布年份、单位类型、发布国家、当前组织选择次数、总计选择次数、发布机构或出版社，数据库来源、发布地区
        return (
          <Form.Item
            name={`type-${_.weightId}`}
            rules={[{ required: true, message: '请选择标签' }]}
            className={style.formItem}
          >
            <Select
              className={style.tableSelect}
              onChange={v => {
                setDataSource(datas => {
                  datas[index].type = v;
                  return [...datas];
                });
              }}
              options={weightDicts.map(d => ({
                label: d.dictLabel,
                value: d.dictValue,
                disabled: dataSource.some(
                  v => v.type === d.dictValue && v.type !== val,
                ),
              }))}
              placeholder='请选择'
            />
          </Form.Item>
        );
      },
    },
    {
      dataIndex: 'weight',
      title: '相对权重(请填写0-1之间的数字)',
      render(val, _, index) {
        return (
          <>
            <Form.Item
              rules={[
                {
                  validator(rule, value, callback) {
                    if (!value || value > 1 || value <= 0) {
                      return callback('请填写0-1之间的数字');
                    }
                    return callback();
                  },
                },
              ]}
              className={style.formItem}
              name={`weight-${_.weightId}`}
            >
              <InputNumber
                precision={4}
                onChange={ev => {
                  setDataSource(datas => {
                    datas[index].weight = String(ev || '');
                    return [...datas];
                  });
                }}
                placeholder='请输入'
              />
            </Form.Item>
            <IconFont
              type='icon-icon-xinzeng'
              className={style.addRowIcon}
              onClick={() => {
                setDataSource(data => {
                  data.splice(index + 1, 0, {
                    companyId,
                    weightId: +Date.now(),
                  });
                  return [...data];
                });
              }}
            />
          </>
        );
      },
    },
    {
      dataIndex: 'action',
      width: 230,
      title: '操作',
      render(_, record, index) {
        return (
          dataSource.length > 1 && (
            <div className={style.items}>
              {record.type === '6' && (
                <Institution companyId={record.companyId as number}>
                  <div className={style.setOrg}>配置机构或出版社</div>
                </Institution>
              )}
              <Button
                className={style.tableDel}
                type='link'
                onClick={async () => {
                  Modal.confirm({
                    title: '确定要删除本条数据？',
                    onOk() {
                      setDataSource(data => {
                        data.splice(index, 1);
                        return [...data];
                      });
                    },
                  });
                }}
              >
                删除
              </Button>
            </div>
          )
        );
      },
    },
  ];
};
