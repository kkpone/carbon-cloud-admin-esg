import React, { FC, useRef, useState } from 'react';
import { Modal, Button, message } from 'antd';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { EditableProTable } from '@ant-design/pro-components';
import { useMount, useUpdate } from 'ahooks';
import { isUndefined } from 'lodash-es';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import styles from './index.module.less';
import {
  addInstitutionWeight,
  deleteInstitutionWeight,
  getInstitutionWeightInfo,
  resetInstitutionWeight,
  updateInstitutionWeight,
} from './service';

const getFuel = async () => {
  const { data } = await apiMnumListALLByDictTypeBatch({
    dictTypes: 'institutionValue',
  });
  return data.data.institutionValue.map(item => ({
    label: item.dictLabel,
    value: item.dictValue,
  }));
};

interface InstitutionProps {
  companyId: number;
}

type DataSourceType = {
  id: React.Key;
  title?: string;
  readonly?: string;
  decs?: string;
  state?: string;
  created_at?: number;
  update_at?: number;
  children?: DataSourceType[];
  institutionDictValue?: string;
  weight?: number;
  updateBy?: string;
};

export const InstitutionModel: FC<InstitutionProps> = props => {
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>([]);
  const [dataSource, setDataSource] = useState<readonly DataSourceType[]>([]);
  const [labelTypeOptions, setLabelTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);

  useMount(async () => {
    const data = await getFuel();
    setLabelTypeOptions(data);
  });

  const EditableProTableRef = useRef<ActionType>();

  const columns: ProColumns<DataSourceType>[] = [
    {
      title: '发布机构或出版社',
      dataIndex: 'institutionDictValue',
      valueType: 'select',
      fieldProps: {
        options: labelTypeOptions.map(item => ({
          label: item.label,
          value: item.value,
          disabled: dataSource.some(v => v.institutionDictValue === item.value),
        })),
        showSearch: true,
      },
    },
    {
      title: '相对权重（请填写0-1之间的数字）',
      dataIndex: 'weight',
      valueType: 'digit',
      sorter: true,
      fieldProps: {
        precision: 4,
      },
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      render: (text, record, _, action) => [
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          key='editable'
          onClick={() => {
            action?.startEditable?.(record.id);
          }}
        >
          编辑
        </a>,
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          key='delete'
          onClick={async () => {
            await deleteInstitutionWeight({ id: record.id as number });
            EditableProTableRef.current?.reload();
          }}
        >
          删除
        </a>,
      ],
    },
  ];

  const { companyId } = props;

  return (
    <div>
      <div>
        <EditableProTable<DataSourceType>
          rowKey='id'
          // maxLength={20}
          actionRef={EditableProTableRef}
          recordCreatorProps={{
            position: 'bottom',
            record: () => ({
              id: (Math.random() * 1000000).toFixed(0),
            }),
          }}
          columns={columns}
          request={async (params, sort) => {
            let weightOrder: 'asc' | 'desc' | undefined = 'desc';
            if (sort.weight === 'ascend') {
              weightOrder = 'asc';
            } else if (sort.weight === 'descend') {
              weightOrder = 'desc';
            }
            const defaultData = await getInstitutionWeightInfo({
              companyId,
              weightOrder: weightOrder as 'asc' | 'desc',
            });
            return {
              data: defaultData.data.data.data,
              total: defaultData.data.data.data.length,
              success: true,
            };
          }}
          value={dataSource}
          onChange={setDataSource}
          editable={{
            editableKeys,
            onlyAddOneLineAlertMessage: '只能同时编辑一行',
            onSave: async (rowKey, data, row) => {
              if (!data.institutionDictValue || isUndefined(data.weight)) {
                message.error('请将表单填写完整');
                return Promise.reject(new Error('请将表单填写完整'));
              }
              if (
                !isUndefined(data.weight) &&
                (data?.weight <= 0 || data?.weight > 1)
              ) {
                message.error('请填写0-1之间的数字');
                return Promise.reject(new Error('请填写0-1之间的数字'));
              }
              if (!row.updateBy) {
                await addInstitutionWeight({
                  companyId,
                  institutionDictValue: data.institutionDictValue,
                  weight: data.weight,
                });
              } else {
                await updateInstitutionWeight({
                  id: row.id as number,
                  companyId,
                  institutionDictValue: data.institutionDictValue,
                  weight: data.weight,
                });
              }
              EditableProTableRef.current?.reload();
            },
            onChange: setEditableRowKeys,
            onDelete: async rowKeys => {
              await deleteInstitutionWeight({ id: rowKeys as number });
              EditableProTableRef.current?.reload();
            },
          }}
        />
      </div>
    </div>
  );
};

export const Institution: FC<InstitutionProps> = props => {
  const { children, companyId } = props;
  const [open, setOpen] = useState(false);
  const handleClick = () => {
    setOpen(true);
  };
  const update = useUpdate();
  const reset = () => {
    Modal.confirm({
      content: '是否重置排序规则至初始化设置',
      okText: '确认重置',
      cancelText: '取消',
      onOk: async () => {
        await resetInstitutionWeight({ companyId });
        update();
      },
    });
  };
  return (
    <div>
      <Modal
        title='配置机构或出版社相对权重'
        width={1024}
        destroyOnClose
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
      >
        <div className={styles.btn}>
          <Button type='primary' onClick={() => reset()}>
            恢复默认配置
          </Button>
        </div>
        <InstitutionModel key={new Date().getTime()} {...props} />
      </Modal>
      {React.isValidElement(children) &&
        React.cloneElement(children, {
          onClick: handleClick,
        } as React.HTMLAttributes<HTMLDivElement>)}
    </div>
  );
};
