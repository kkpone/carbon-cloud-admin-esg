/*
 * @@description:单位换算 list
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-05-31 23:53:50
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-23 14:13:50
 */

import { FC, useEffect, useState, useMemo, useRef } from 'react';
import { IconFont } from '@components/IconFont';
import { Form, Input, Modal, Select } from 'antd';
import { SearchFormItem } from '@views/components/SearchForm';
import { uniqBy } from 'lodash-es';
import style from './index.module.scss';
import { Button } from '@/components/Button';
import { useDictColumn } from './utils/columns';
import Permission from '@/utils/permission';

import { clearObject } from '@/utils';
import { listALLByDictTypeBatch } from '@/api/api';
import { OptionsLike, UnitsType } from './utils/type';
import { SearchTable, SearchTableRef } from '@/components/SearchTable';
import { Dicts } from '../emission/utils/index-type';
import { getUnits, unitAdd, unitDelete, unitEdit } from '@/api/units';
import { UnitParams, Units } from '@/api/units/type';
import { Toast } from '@/utils/verifty';

type SearchProps = Partial<UnitParams>;

const Dict: FC = () => {
  const [form] = Form.useForm<SearchProps>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [modalFormVal, setModalFormVal] = useState<SearchProps>();
  const searchTableRef = useRef<SearchTableRef<any>>();
  // 所有的单位
  const [originUnits, setOriginUnits] = useState<Dicts[]>([]);

  // 单位类别
  const [unitsType] = useMemo(() => {
    const types = uniqBy(
      originUnits?.map(u => ({
        label: u.sourceName,
        value: u.sourceType,
      })),
      'value',
    );

    return [types];
  }, [originUnits]);

  // 创建数据使用的单位
  const [units, setUnits] = useState<OptionsLike[]>([]);

  // 获取字典项
  const getUnitsType = async () => {
    return listALLByDictTypeBatch<UnitsType>({ dictTypes: 'factorUnitM' }).then(
      ({ data }) => {
        setOriginUnits(data?.data?.factorUnitM);
      },
    );
  };

  const columns = useDictColumn<Units>({
    onEdit: record => {
      form.setFieldsValue({
        ...record,
        unitValue: +record.unitValue,
      });
      setModalFormVal({ ...record });
    },
    onDelete: record => {
      unitDelete(record.id).then(({ data }) => {
        if (data.code === 200) {
          Toast('success', '删除成功');
          searchTableRef.current?.reload();
        }
      });
    },
  });

  const closeCreateDictModal = () => {
    setModalFormVal(undefined);
  };
  // 搜索表单字段
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'unitOne',
        label: '单位1',
        type: 'select',
        className: style.select,
        searchOptionData: originUnits,
      },
      {
        name: 'unitTwo',
        label: '单位2',
        type: 'select',
        className: style.select,
        searchOptionData: originUnits,
      },
      {
        name: 'unitType',
        label: '单位类型',
        type: 'select',
        className: style.select,
        searchOptionData: unitsType,
      },
    ],
    [unitsType],
  );
  //  单位是否禁止选择
  const [disableUnit, setDisableUnit] = useState(true);
  useEffect(() => {
    getUnitsType();
  }, []);

  const rule = [{ required: true, message: '请输入单位1/单位2' }];
  const selectRule = (name: string) =>
    rule.map(t => ({ ...t, message: `请选择${name}` }));
  // 表单是否禁用
  const modalFormItemDisabled = !!modalFormVal?.id;
  return (
    <div className={style.wrapper}>
      <SearchTable
        ref={searchTableRef}
        search={{
          formList,
        }}
        tableTopNode={
          <Permission flag='system:unit:add'>
            <div className={style.addDict}>
              <Button
                type='link'
                icon={<IconFont type='icon-icon-tianjia' />}
                onClick={async () => {
                  const fieldsValues = form.getFieldsValue();
                  clearObject(fieldsValues);
                  form.setFieldsValue(fieldsValues);
                  setModalFormVal({
                    id: null,
                  });
                }}
              >
                新增换算公式
              </Button>
            </div>
          </Permission>
        }
        tableProps={{
          isUseIndex: true,
          pagination: {},
          // @ts-ignore
          columns,
          getDateSource: async ({ page, search, setDataSource, setTotal }) => {
            return getUnits({
              pageNum: page.current,
              pageSize: page.pageSize,
              ...search,
            }).then(({ data }) => {
              setDataSource(data?.rows);
              setTotal(data?.total || 0);
            });
          },
        }}
      />
      <Modal
        title={modalFormVal?.id ? '编辑公式' : '新增公式'}
        open={!!modalFormVal}
        onCancel={() => {
          form.resetFields();
          closeCreateDictModal();
        }}
        maskClosable={false}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);

          form
            .validateFields()
            .then(fields => {
              // edit
              if (modalFormVal?.id) {
                return unitEdit({
                  ...fields,
                  id: modalFormVal.id,
                } as Units).then(({ data }) => {
                  if (data.code === 200) {
                    Toast('success', '编辑成功');
                    searchTableRef.current?.reload();
                    setModalFormVal(undefined);
                  }
                });
              }
              // create;
              return unitAdd(fields as Units).then(({ data }) => {
                if (data.code === 200) {
                  Toast('success', '新增成功');
                  searchTableRef.current?.reload();
                  setModalFormVal(undefined);
                }
              });
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <Form
          form={form}
          onValuesChange={changeVal => {
            if (changeVal.unitType) {
              setDisableUnit(false);
            }
          }}
        >
          <Form.Item
            label='单位类型'
            name='unitType'
            rules={selectRule('单位类型')}
          >
            <Select
              placeholder='请选择'
              options={unitsType}
              disabled={modalFormItemDisabled}
              onChange={val => {
                setUnits(
                  originUnits
                    .filter(u => u.sourceType === val)
                    .map(u => ({ label: u.dictLabel, value: u.dictValue })),
                );
                form.setFieldsValue({
                  unitTwo: undefined,
                  unitOne: undefined,
                });
              }}
            />
          </Form.Item>
          <div className={style.unitsGroup}>
            <Form.Item label='单位1' name='unitOne' rules={selectRule('单位1')}>
              <Select
                placeholder='请选择'
                options={units}
                disabled={modalFormItemDisabled || disableUnit}
              />
            </Form.Item>
            <Form.Item label='单位2' name='unitTwo' rules={selectRule('单位2')}>
              <Select
                placeholder='请选择'
                options={units}
                disabled={modalFormItemDisabled || disableUnit}
              />
            </Form.Item>
          </div>
          <Form.Item label='单位1/单位2' name='unitValue' rules={rule}>
            <Input placeholder='请输入' type='number' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Dict;
