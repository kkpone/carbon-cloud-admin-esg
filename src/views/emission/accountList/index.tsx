/*
 * @@description: 核算场景配置
 */
import { ProTable } from '@ant-design/pro-components';
import type {
  ProColumns,
  ActionType,
  FormInstance,
} from '@ant-design/pro-components';
import { useMount } from 'ahooks';
import {
  Button,
  Space,
  Popconfirm,
  Modal,
  Form,
  Table,
  Input,
  Radio,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { omitBy, isNil } from 'lodash-es';
import { FC, useMemo, useRef, useState, useEffect, useCallback } from 'react';

import styles from './index.module.less';
import { Dict } from '../EmissionMineFactorDetail/service';
import {
  apiListALLByDictTypeData,
  getAccountList,
  updateAccountStatus,
  saveAccountConfig,
  getLabelList,
  getAccountDetail,
  AccountListItem,
  LabelListItem,
} from '../service';

// 核算业务选项
const accountTypeOptions = [
  { label: '企业碳核算', value: '2' },
  { label: '产品碳足迹', value: '1' },
];

const AccountList: FC = () => {
  const tableRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [accountType, setAccountType] = useState<string>();
  const [ghgTypeOptions, setGhgTypeOptions] = useState<any[]>([]);
  const [factorConfigVisible, setFactorConfigVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<AccountListItem | null>(
    null,
  );
  const [configForm] = Form.useForm();
  const [labelType, setLabelType] = useState<string>('emission');
  const [labelNameSearch, setLabelNameSearch] = useState<string>('');
  // 不同 labelType 使用不同的 selectedRowKeys
  const [selectedRowKeysMap, setSelectedRowKeysMap] = useState<{
    emission: React.Key[];
    ghg: React.Key[];
    lca: React.Key[];
  }>({
    emission: [],
    ghg: [],
    lca: [],
  });
  // 记录初始值，用于判断是否有改动
  const [initialSelectedRowKeysMap, setInitialSelectedRowKeysMap] = useState<{
    emission: React.Key[];
    ghg: React.Key[];
    lca: React.Key[];
  }>({
    emission: [],
    ghg: [],
    lca: [],
  });
  const [labelListData, setLabelListData] = useState<LabelListItem[]>([]);
  const [labelListLoading, setLabelListLoading] = useState<boolean>(false);
  // 产品碳足迹的排放源类型选项
  const [footprintEmissionSourceOptions, setFootprintEmissionSourceOptions] =
    useState<{ value: string; label: string }[]>([]);

  // 根据核算业务获取核算场景选项
  const scenarioOptions = useMemo(() => {
    if (accountType === '2') {
      // 企业碳核算：返回从接口获取的排放源类型
      const ghgTypeOptionsResult: { value: string; label: string }[] = [];
      ghgTypeOptions.forEach((item: any) => {
        item.enumList?.forEach((itemInner: Dict) => {
          ghgTypeOptionsResult.push({
            value: itemInner.dictValue,
            label: itemInner.dictLabel,
          });
        });
      });
      return ghgTypeOptionsResult;
    }
    if (accountType === '1') {
      // 产品碳足迹：返回排放源类型（使用产品碳足迹专用接口）
      return footprintEmissionSourceOptions;
    }
    return [];
  }, [accountType, ghgTypeOptions, footprintEmissionSourceOptions]);

  useMount(async () => {
    // 获取产品碳足迹的排放源类型数据（页面初始化时获取一次）
    try {
      const { data } = await apiListALLByDictTypeData({
        dictType: 'carbonFootType',
      });
      if (data?.data && Array.isArray(data.data)) {
        // const formattedData = data.data.map((item: Dict) => ({
        //   value: item.dictValue,
        //   label: item.dictLabel,
        // }));
        const TypeOptionsResult: { value: string; label: string }[] = [];
        data.data.forEach((item: any) => {
          item.enumList?.forEach((itemInner: Dict) => {
            TypeOptionsResult.push({
              value: itemInner.dictValue,
              label: itemInner.dictLabel,
            });
          });
        });
        // return ghgTypeOptionsResult;
        setFootprintEmissionSourceOptions(TypeOptionsResult);
      }
    } catch (error) {
      // 获取产品碳足迹排放源类型失败
    }

    // 获取GHG范围数据
    try {
      const { data } = await apiListALLByDictTypeData({
        dictType: 'ghg_type',
      });
      if (data?.data) {
        setGhgTypeOptions(data.data);
      }
    } catch (error) {
      // 获取GHG范围数据失败
    }
  });

  // 处理启用/禁用
  const handleStatusChange = async (
    record: AccountListItem,
    status: number,
  ) => {
    try {
      await updateAccountStatus({
        id: record.id,
        status,
      });
      tableRef.current?.reload();
    } catch (error) {
      // 更新状态失败
    }
  };

  // 获取标签列表数据
  const fetchLabelList = useCallback(async () => {
    if (!currentRecord?.id) return;
    setLabelListLoading(true);
    try {
      const { data } = await getLabelList({
        id: currentRecord.id,
        type: labelType as 'ghg' | 'lca' | 'emission',
        labelName: labelNameSearch || undefined,
      });
      if (data && Array.isArray(data.data.data)) {
        setLabelListData(data.data.data);
      } else {
        setLabelListData([]);
      }
    } catch (error) {
      setLabelListData([]);
    } finally {
      setLabelListLoading(false);
    }
  }, [currentRecord?.id, labelType, labelNameSearch]);

  // 获取核算场景详情并回填选中项
  const fetchAccountDetail = useCallback(async () => {
    if (!currentRecord?.id) return;
    try {
      const result = await getAccountDetail({ id: currentRecord.id });

      const { data } = result.data.data;

      if (data) {
        // 获取所有标签类型的选中项
        const emissionKeys = data.emissionLabels
          ? data.emissionLabels.split(',').filter(Boolean)
          : [];
        const ghgKeys = data.ghgLabels
          ? data.ghgLabels.split(',').filter(Boolean)
          : [];
        const lcaKeys = data.lcaLabels
          ? data.lcaLabels.split(',').filter(Boolean)
          : [];

        const newSelectedRowKeysMap = {
          emission: emissionKeys,
          ghg: ghgKeys,
          lca: lcaKeys,
        };

        setSelectedRowKeysMap(newSelectedRowKeysMap);
        // 保存初始值用于判断是否有改动
        setInitialSelectedRowKeysMap(newSelectedRowKeysMap);
      }
    } catch (error) {
      // 获取详情失败
    }
  }, [currentRecord?.id]);

  // 当弹窗打开或当前记录变化时，获取详情数据
  useEffect(() => {
    if (factorConfigVisible && currentRecord?.id) {
      fetchAccountDetail();
    }
  }, [factorConfigVisible, currentRecord?.id, fetchAccountDetail]);

  // 当标签类型、搜索条件或当前记录变化时，重新获取标签列表
  useEffect(() => {
    if (factorConfigVisible && currentRecord?.id) {
      fetchLabelList();
    }
  }, [
    factorConfigVisible,
    currentRecord?.id,
    labelType,
    labelNameSearch,
    fetchLabelList,
  ]);

  // 标签类型选项
  const labelTypeOptions = [
    { label: '排放源类型', value: 'emission' },
    { label: 'GHG范围', value: 'ghg' },
    { label: 'LCA阶段', value: 'lca' },
  ];

  // 关闭弹窗时清空数据
  useEffect(() => {
    if (!factorConfigVisible) {
      setSelectedRowKeysMap({
        emission: [],
        ghg: [],
        lca: [],
      });
      setInitialSelectedRowKeysMap({
        emission: [],
        ghg: [],
        lca: [],
      });
      setLabelListData([]);
      setLabelNameSearch('');
    }
  }, [factorConfigVisible]);

  // 标签配置表格列
  const labelTableColumns: ColumnsType<LabelListItem> = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '标签名称',
      dataIndex: 'dictLabel',
      key: 'dictLabel',
    },
    {
      title: '因子数量',
      dataIndex: 'FactorCounts',
      key: 'FactorCounts',
      width: 120,
    },
  ];

  const columns: ProColumns<AccountListItem>[] = [
    {
      title: '序号',
      dataIndex: 'index',
      valueType: 'indexBorder',
      width: 80,
      fixed: 'left',
    },
    {
      title: '核算业务',
      dataIndex: 'accountType',
      width: 120,
      valueType: 'select',
      fieldProps: {
        options: accountTypeOptions,
        onChange: (value: string) => {
          setAccountType(value);
          formRef.current?.setFieldValue('type', undefined);
        },
      },
      render: (_: any, record: AccountListItem) => {
        const option = accountTypeOptions.find(
          opt => opt.value === record.accountType,
        );
        return option?.label || '--';
      },
    },
    {
      title: '核算场景',
      dataIndex: 'type',
      width: 300,
      valueType: 'select',
      colSize: 1,
      fieldProps: {
        options: scenarioOptions,
        style: { width: 300 },
      },
      render: (_: any, record: AccountListItem) => {
        return record.typeName || '--';
      },
    },
    {
      title: '排放源类型',
      dataIndex: 'emissionLabels',
      width: 200,
      hideInSearch: true,
    },
    {
      title: 'GHG范围',
      dataIndex: 'ghgLabels',
      width: 250,
      hideInSearch: true,
    },
    {
      title: 'LCA阶段',
      dataIndex: 'lcaLabels',
      width: 200,
      hideInSearch: true,
    },
    {
      title: '覆盖因子数量',
      dataIndex: 'factorCounts',
      width: 120,
      hideInSearch: true,
      render: (_: any, record: AccountListItem) => {
        return record.factorCounts || '0';
      },
    },
    {
      title: '操作',
      dataIndex: 'actions',
      width: 200,
      fixed: 'right',
      hideInSearch: true,
      render: (_: any, record: AccountListItem) => {
        const isEnabled = record.status === 1;
        return (
          <Space>
            <Button
              type='link'
              onClick={() => {
                setCurrentRecord(record);
                setFactorConfigVisible(true);
                // 设置表单初始值
                setTimeout(() => {
                  configForm.setFieldsValue({
                    emissionLabels: record.emissionLabels
                      ? record.emissionLabels.split(',')
                      : [],
                    ghgLabels: record.ghgLabels
                      ? record.ghgLabels.split(',').map((val: string) => {
                          // 查找对应的级联路径
                          const foundGhg = ghgTypeOptions.find((ghg: any) => {
                            return ghg?.enumList?.some(
                              (item: Dict) => item.dictValue === val,
                            );
                          });
                          if (foundGhg) {
                            const foundItem = foundGhg.enumList?.find(
                              (item: Dict) => item.dictValue === val,
                            );
                            if (foundItem) {
                              return [foundGhg.dictValue, val];
                            }
                          }
                          return null;
                        })
                      : [],
                    lcaLabels: record.lcaLabels
                      ? record.lcaLabels.split(',')
                      : [],
                  });
                }, 0);
              }}
            >
              因子配置
            </Button>
            {isEnabled ? (
              <Popconfirm
                title='是否禁用该核算场景？'
                onConfirm={() => handleStatusChange(record, 0)}
                okText='确定'
                cancelText='取消'
              >
                <Button type='link'>禁用</Button>
              </Popconfirm>
            ) : (
              <Popconfirm
                title='是否启用该核算场景？'
                onConfirm={() => handleStatusChange(record, 1)}
                okText='确定'
                cancelText='取消'
              >
                <Button type='link'>启用</Button>
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div className={styles.content}>
      <ProTable<AccountListItem>
        columns={columns}
        actionRef={tableRef}
        formRef={formRef}
        pagination={{
          defaultPageSize: 10,
        }}
        search={{
          labelWidth: 120,
          span: 8,
        }}
        request={async params => {
          const { current = 1, pageSize = 10 } = params;
          const filterParams = omitBy(
            {
              accountType: params.accountType,
              type: params.type,
              ghgLabels: params.ghgLabels,
              emissionLabels: params.emissionLabels,
            },
            isNil,
          );
          try {
            const { data } = await getAccountList({
              ...filterParams,
              pageNum: current,
              pageSize,
            });
            if (data?.code === 200) {
              return {
                data: data.data.data || [],
                success: true,
                total: data.total || 0,
              };
            }
          } catch (error) {
            // 请求失败
          }
          return {
            data: [],
            success: false,
            total: 0,
          };
        }}
      />
      {/* 因子配置弹窗 */}
      <Modal
        title='因子配置'
        open={factorConfigVisible}
        onCancel={() => {
          setFactorConfigVisible(false);
          setCurrentRecord(null);
          setLabelType('emission');
          setLabelNameSearch('');
          setSelectedRowKeysMap({
            emission: [],
            ghg: [],
            lca: [],
          });
          setInitialSelectedRowKeysMap({
            emission: [],
            ghg: [],
            lca: [],
          });
        }}
        onOk={async () => {
          try {
            if (currentRecord?.id) {
              // 检查哪些 labelType 有改动，只提交有改动的
              const typesToSave: Array<'emission' | 'ghg' | 'lca'> = [];

              // 比较每个类型是否有改动
              ['emission', 'ghg', 'lca'].forEach(type => {
                const current =
                  selectedRowKeysMap[type as 'emission' | 'ghg' | 'lca'];
                const initial =
                  initialSelectedRowKeysMap[type as 'emission' | 'ghg' | 'lca'];
                // 比较数组是否相同（转换为字符串后排序比较）
                const currentSorted = [...current].map(String).sort().join(',');
                const initialSorted = [...initial].map(String).sort().join(',');
                if (currentSorted !== initialSorted) {
                  typesToSave.push(type as 'emission' | 'ghg' | 'lca');
                }
              });

              // 提交所有有改动的类型
              if (typesToSave.length > 0) {
                await Promise.all(
                  typesToSave.map(type => {
                    const selectedIds = selectedRowKeysMap[type].map(key =>
                      Number(key),
                    );
                    return saveAccountConfig({
                      id: currentRecord.id,
                      type,
                      dictValueList: selectedIds,
                    });
                  }),
                );
              }

              tableRef.current?.reload();
              setFactorConfigVisible(false);
              setCurrentRecord(null);
              setLabelType('emission');
              setLabelNameSearch('');
              setSelectedRowKeysMap({
                emission: [],
                ghg: [],
                lca: [],
              });
              setInitialSelectedRowKeysMap({
                emission: [],
                ghg: [],
                lca: [],
              });
            }
          } catch (error) {
            // 保存失败
          }
        }}
        width={1000}
        okText='确认'
        cancelText='取消'
      >
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Form.Item label='标签类型' style={{ marginBottom: 0 }}>
              <Radio.Group
                value={labelType}
                onChange={e => {
                  setLabelType(e.target.value);
                  setLabelNameSearch('');
                  // 切换类型时不需要重新获取详情，因为已经保存在 selectedRowKeysMap 中
                }}
                options={labelTypeOptions}
                optionType='button'
                buttonStyle='solid'
              />
            </Form.Item>
            <Form.Item label='标签名称' style={{ marginBottom: 0 }}>
              <Input
                value={labelNameSearch}
                onChange={e => setLabelNameSearch(e.target.value)}
                onPressEnter={fetchLabelList}
                placeholder='请输入'
                style={{ width: 200 }}
                allowClear
              />
            </Form.Item>
            <Button type='primary' onClick={fetchLabelList}>
              查询
            </Button>
            <Button
              onClick={() => {
                setLabelNameSearch('');
                fetchLabelList();
              }}
            >
              重置
            </Button>
          </Space>
        </div>
        <Table
          columns={labelTableColumns}
          dataSource={labelListData}
          rowKey='dictValue'
          loading={labelListLoading}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys:
              selectedRowKeysMap[labelType as 'emission' | 'ghg' | 'lca'] || [],
            onChange: (keys: React.Key[]) => {
              setSelectedRowKeysMap(prev => ({
                ...prev,
                [labelType]: keys,
              }));
            },
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: total => `共 ${total} 条`,
          }}
        />
      </Modal>
    </div>
  );
};

export default AccountList;
