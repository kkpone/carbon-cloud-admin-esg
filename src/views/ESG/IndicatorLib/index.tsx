/* eslint-disable react/no-unstable-nested-components */
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ProTable, ActionType } from '@ant-design/pro-components';
import { Button, Menu, Modal, Tag, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import { isNil, omit } from 'lodash-es';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  addTopic,
  batchDeleteIndicators,
  deleteIndicator,
  deleteTopic,
  editTopic,
  getIndicatorList,
  getTopicList,
  toggleIndicatorStatus,
} from './service';
import { Indicator, Topic, TopicGroup } from './type';
import { getFrameworkIndustryOptions } from '../FrameworkLib/service';
import { getAllFrameworkIndicatorTree } from '../components/IndicatorDetails/service';
import TopicModal from '../components/TopicModal';
import {
  ESG_DIMENSION_COLOR,
  ESG_DIMENSION_LABEL,
  FRAMEWORK_INDICATOR_NATURE_LABEL,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
  INDICATOR_STATUS,
  INDICATOR_STATUS_LABEL,
  resolveFrameworkIndustryLabel,
} from '../constant';

const totalId = '0';

const ESGIndicatorLib: FC = () => {
  const tableRef = useRef<ActionType>();
  const pageRef = useRef<HTMLDivElement>(null);

  const [topicList, setTopicList] = useState<TopicGroup[]>([]);

  const [indicatorList, setIndicatorList] = useState<Indicator[]>([]);

  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [tableScrollY, setTableScrollY] = useState<number>(480);
  const [openGroupKeys, setOpenGroupKeys] = useState<string[]>(['1', '2', '3', '4']);

  const searchParamsRef = useRef<Record<string, any>>({});

  const [menuId, setMenuId] = useState<{
    ids: (string | number)[];
    isGroup: boolean;
  }>({
    ids: [totalId],
    isGroup: true,
  });

  const [topicModalProps, setTopicModalProps] = useState<{
    open: boolean;
    id?: number;
    moduleType?: number;
    parentId?: number;
  }>({ open: false });

  const [standardList, setStandardList] = useState<Record<string, any>[]>([]);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);

  const history = useHistory();

  const onTopicModalClose = () => {
    setTopicModalProps({
      open: false,
      id: undefined,
      moduleType: undefined,
      parentId: undefined,
    });
  };

  const queryTopic = async (opt?: { setFirstTopic?: boolean }) => {
    const { data } = await getTopicList();
    const topics = data.data;
    setTopicList(topics);

    if (opt?.setFirstTopic) {
      setMenuId({ ids: [totalId], isGroup: true });
    }
  };

  const onTopicAddEdit = async (topic: Topic) => {
    if (isNil(topic.id)) {
      await addTopic(topic);
      if (topic.parentId) {
        setOpenGroupKeys(prev =>
          prev.includes(`${topic.parentId}`)
            ? prev
            : [...prev, `${topic.parentId}`],
        );
      }
    } else {
      await editTopic(topic);
    }
    Toast('success', '操作成功');
    queryTopic();
    onTopicModalClose();
  };

  const onTopicDelete = (topic: Topic) => {
    Modal.confirm({
      title: '提示',
      content: (
        <>
          <div>确认删除该议题：{topic.name}？</div>
          <div>删除后，议题包含指标将同步删除</div>
        </>
      ),
      onOk: async () => {
        await deleteTopic({ id: topic.id });
        Toast('success', '删除成功');
        queryTopic({
          setFirstTopic: menuId.ids.some(item => String(item) === String(topic.id)),
        });
      },
    });
  };

  const renderTopicMenuItems = (
    topics: Topic[],
    moduleCode: number,
    parentTrail: string[],
  ): NonNullable<MenuProps['items']> => {
    return topics.map(topic => {
      const topicKey = `${topic.id}`;
      const currentTrail = [...parentTrail, topicKey];
      const hasChildren = Boolean(topic.children && topic.children.length > 0);
      const labelNode = (
        <div
          className={styles.subjectItem}
          onClick={e => {
            if (hasChildren) {
              e.stopPropagation();
              setMenuId({ ids: currentTrail, isGroup: false });
            }
          }}
        >
          <Tooltip title={topic.name} placement='right'>
            <span className={styles.topicName}>{topic.name}</span>
          </Tooltip>
          <span className={styles.subjectActions}>
            <Tooltip title='新增下级议题'>
              <PlusOutlined
                className={styles.subjectBtn}
                onClick={e => {
                  e.stopPropagation();
                  setTopicModalProps({
                    open: true,
                    moduleType: moduleCode,
                    parentId: topic.id,
                  });
                }}
              />
            </Tooltip>
            <Tooltip title='编辑议题'>
              <EditOutlined
                className={styles.subjectBtn}
                onClick={e => {
                  e.stopPropagation();
                  setTopicModalProps({
                    open: true,
                    id: topic.id,
                    moduleType: moduleCode,
                  });
                }}
              />
            </Tooltip>
            <Tooltip title='删除议题'>
              <DeleteOutlined
                className={styles.subjectBtn}
                onClick={e => {
                  e.stopPropagation();
                  onTopicDelete(topic);
                }}
              />
            </Tooltip>
          </span>
        </div>
      );

      if (hasChildren) {
        return {
          key: topicKey,
          label: labelNode,
          children: renderTopicMenuItems(
            topic.children || [],
            moduleCode,
            currentTrail,
          ),
        };
      }

      return {
        key: topicKey,
        label: labelNode,
      };
    });
  };

  const onIndicatorDelete = async (indicator: Indicator) => {
    Modal.confirm({
      title: '提示',
      content: <div>确认删除该指标：{indicator.name}？</div>,
      onOk: async () => {
        const { data } = await deleteIndicator({ id: indicator.id });
        if (data.code === 200) {
          Toast('success', '删除成功');
          setSelectedRowKeys(prev => prev.filter(key => key !== indicator.id));
          tableRef.current?.reload();
        }

        if (data.code === 202) {
          Modal.error({
            title: '该指标被以下指标在公式中引用，请编辑公式后再删除',
            content: data.data.map((indicatorName, index) => (
              <div key={indicatorName}>
                <span style={{ marginRight: 8 }}>{index + 1}.</span>
                <span>{indicatorName}</span>
              </div>
            )),
          });
        }
      },
    });
  };

  const onBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      return;
    }
    Modal.confirm({
      title: '批量删除',
      content: `确认删除已选中的 ${selectedRowKeys.length} 条指标？删除后不可恢复。`,
      okButtonProps: { danger: true },
      onOk: async () => {
        const { deletedCount, blockedNames } = await batchDeleteIndicators(
          selectedRowKeys,
        );
        if (deletedCount > 0) {
          Toast('success', `成功删除 ${deletedCount} 条指标`);
        }
        if (blockedNames.length > 0) {
          Modal.error({
            title: '部分指标被以下指标在公式中引用，请编辑公式后再删除',
            content: blockedNames.map((indicatorName, index) => (
              <div key={indicatorName}>
                <span style={{ marginRight: 8 }}>{index + 1}.</span>
                <span>{indicatorName}</span>
              </div>
            )),
          });
        }
        setSelectedRowKeys([]);
        tableRef.current?.reload();
      },
    });
  };

  const onIndicatorToggleStatus = async (indicator: Indicator) => {
    await toggleIndicatorStatus({
      id: indicator.id,
      status: Number(!indicator.status),
    });
    Toast('success', '操作成功');
    tableRef.current?.reload();
  };

  useEffect(() => {
    const calcHeight = () => {
      const wrapper = pageRef.current;
      if (!wrapper) {
        return;
      }
      const thead = wrapper.querySelector('.ant-table-thead') as HTMLElement | null;
      if (!thead) {
        return;
      }
      const nextHeight = Math.max(
        260,
        Math.floor(window.innerHeight - thead.getBoundingClientRect().bottom - 52),
      );
      setTableScrollY(nextHeight);
    };
    const timer = window.setTimeout(calcHeight, 60);
    window.addEventListener('resize', calcHeight);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', calcHeight);
    };
  }, [indicatorList.length]);

  useEffect(() => {
    queryTopic({ setFirstTopic: true });
    getFrameworkIndustryOptions().then(setIndustryOptions);
    getAllFrameworkIndicatorTree().then(({ data }) => {
      setStandardList(
        (data.data || []).map(({ frameId, frameName }) => {
          return { value: frameId, label: frameName };
        }),
      );
    });
  }, []);

  return (
    <div ref={pageRef} className={styles.pageWrapper}>
      <TopicModal
        {...topicModalProps}
        topicList={topicList}
        onCancel={onTopicModalClose}
        onConfirm={onTopicAddEdit}
      />
      <ProTable<
        Indicator,
        { menuId: { ids: (number | string)[]; isGroup: boolean } }
      >
        tableClassName={styles.table}
        actionRef={tableRef}
        dataSource={indicatorList}
        params={{ menuId }}
        rowKey='id'
        pagination={false}
        loading={loading}
        tableLayout='fixed'
        rowSelection={{
          selectedRowKeys,
          onChange: keys => setSelectedRowKeys(keys as number[]),
        }}
        tableAlertRender={false}
        options={false}
        search={{
          labelWidth: 'auto',
          defaultCollapsed: false,
          collapseRender: false,
        }}
        columns={[
          {
            dataIndex: 'code',
            title: '指标编码',
            width: 140,
            fixed: 'left',
            hideInSearch: true,
          },
          {
            dataIndex: 'name',
            title: '指标名称',
            width: 280,
            fixed: 'left',
          },
          {
            dataIndex: 'topicIdStr',
            title: '所属议题',
            width: 180,
            hideInSearch: true,
          },
          {
            dataIndex: 'esgDimension',
            title: 'ESG维度',
            width: 115,
            hideInSearch: true,
            render: (_, record) =>
              record.esgDimension ? (
                <Tag color={ESG_DIMENSION_COLOR[record.esgDimension]}>
                  {ESG_DIMENSION_LABEL[record.esgDimension] ||
                    record.esgDimension}
                </Tag>
              ) : (
                '-'
              ),
          },
          {
            dataIndex: 'standardStr',
            title: '参考标准',
            width: 260,
            valueType: 'select',
            fieldProps: {
              options: standardList,
              mode: 'multiple',
            },
          },
          {
            dataIndex: 'industry',
            title: '适用行业',
            width: 170,
            valueType: 'select',
            fieldProps: {
              options: industryOptions,
              placeholder: '全部',
              showSearch: true,
              optionFilterProp: 'label',
            },
            render: (_, record) =>
              resolveFrameworkIndustryLabel(
                Array.isArray(record.industry)
                  ? record.industry[0]
                  : record.industry,
                industryOptions,
              ),
          },
          {
            dataIndex: 'nature',
            title: '指标性质',
            width: 105,
            hideInSearch: true,
            render: (_, record) =>
              record.nature
                ? FRAMEWORK_INDICATOR_NATURE_LABEL[record.nature]
                : '-',
          },
          {
            dataIndex: 'indicatorCategory',
            title: '指标类型',
            width: 110,
            hideInSearch: true,
            render: (_, record) => record.indicatorCategory || '-',
          },
          {
            dataIndex: 'orderNum',
            title: '排序',
            width: 80,
            hideInSearch: true,
          },
          {
            dataIndex: 'status',
            title: '状态',
            width: 90,
            valueType: 'select',
            fieldProps: {
              options: Object.values(INDICATOR_STATUS).map(value => ({
                value,
                label: INDICATOR_STATUS_LABEL[value],
              })),
            },
            render: (_, record) => INDICATOR_STATUS_LABEL[record.status],
          },
          {
            dataIndex: 'updateBy',
            title: '更新人',
            width: 130,
            hideInSearch: true,
          },
          {
            dataIndex: 'updateTime',
            title: '更新时间',
            width: 175,
            hideInSearch: true,
          },
          {
            dataIndex: 'operate',
            width: 155,
            title: '操作',
            hideInSearch: true,
            fixed: 'right',
            render: (_, indicator) => (
              <div className={styles.operateColumn}>
                <Button
                  type='link'
                  onClick={() => {
                    history.push({
                      pathname: RouteMaps.ESGIndicatorEdit.replace(
                        ':id',
                        `${indicator.id}`,
                      ),
                      search: `?topicId=${menuId.ids}`,
                    });
                  }}
                >
                  详情
                </Button>
                <Button
                  type='link'
                  onClick={() => onIndicatorToggleStatus(indicator)}
                >
                  {INDICATOR_STATUS_LABEL[Number(!indicator.status)]}
                </Button>
                <Button
                  type='link'
                  onClick={() => onIndicatorDelete(indicator)}
                >
                  删除
                </Button>
              </div>
            ),
          },
        ]}
        scroll={{ x: 2040, y: tableScrollY }}
        tableRender={(_, dom, { table }) => {
          return (
            <div className={styles.tableSection}>
              <div className={styles.tableToolbar}>
                <span className={styles.tableToolbarTitle}>指标列表</span>
                <div className={styles.tableToolbarActions}>
                  {selectedRowKeys.length > 0 && (
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={onBatchDelete}
                    >
                      批量删除（{selectedRowKeys.length}）
                    </Button>
                  )}
                  <Button
                    type='primary'
                    icon={<PlusOutlined />}
                    onClick={() => {
                      history.push({
                        pathname: RouteMaps.ESGIndicatorAdd,
                        search: `?parentIds=${menuId.ids}`,
                      });
                    }}
                  >
                    新增
                  </Button>
                </div>
              </div>
              <div className={styles.tableContent}>
                <Menu
                rootClassName={styles.subjectMenu}
                openKeys={openGroupKeys}
                onOpenChange={keys => setOpenGroupKeys(keys as string[])}
                selectedKeys={[...(menuId.ids || [])]
                  .reverse()
                  .map(id => `${id}`)}
                mode='inline'
                items={[
                  {
                    key: totalId,
                    label: (
                      <div
                        onClick={e => {
                          e.stopPropagation();
                          setMenuId({ ids: [totalId], isGroup: true });
                        }}
                      >
                        全部
                      </div>
                    ),
                  },
                  ...topicList.map(group => {
                    const groupId = `${group.code}`;
                    return {
                      key: groupId,
                      label: (
                        <div
                          className={styles.subjectItem}
                          onClick={e => {
                            e.stopPropagation();
                            setMenuId({
                              ids: [groupId],
                              isGroup: true,
                            });
                          }}
                        >
                          <span>{group.name}</span>
                          <Tooltip title='新增下级议题'>
                            <PlusOutlined
                              className={styles.subjectBtn}
                              onClick={e => {
                                e.stopPropagation();
                                setTopicModalProps({
                                  open: true,
                                  moduleType: group.code,
                                });
                              }}
                            />
                          </Tooltip>
                        </div>
                      ),
                      children: renderTopicMenuItems(
                        group.topicList || [],
                        group.code,
                        [groupId],
                      ),
                    };
                  }),
                ]}
                onSelect={({ keyPath }) => {
                  setMenuId({ ids: [...keyPath].reverse(), isGroup: false });
                }}
              />
              {table}
            </div>
            </div>
          );
        }}
        request={async params => {
          try {
            setLoading(true);
            const { menuId: activeMenu, ...rest } = params;

            const currMenuId = [...activeMenu.ids].pop();
            const { isGroup } = activeMenu;
            const restParams = rest as unknown as {
              standardStr: number[][];
            };

            searchParamsRef.current = {
              ...omit(restParams, 'standardStr'),
              standard: restParams.standardStr?.join(','),
            };
            const { data } = await getIndicatorList({
              ...searchParamsRef.current,
              ...(isGroup
                ? {
                    moduleType: currMenuId === totalId ? undefined : currMenuId,
                  }
                : { topicId: currMenuId }),
            });

            setIndicatorList(
              data.data.map(indicator => ({
                ...indicator,
                children: indicator.isLeaf ? undefined : [],
              })),
            );
            setExpandedRowKeys([]);
            setSelectedRowKeys([]);
          } finally {
            setLoading(false);
          }

          // 这个return防止ts报错 table数据源由dataSource控制
          return { data: [] };
        }}
        expandable={{
          expandedRowKeys,
          onExpand: async (expanded, record) => {
            try {
              setLoading(true);

              setExpandedRowKeys(
                expanded
                  ? [...expandedRowKeys, record.id]
                  : expandedRowKeys.filter(key => key !== record.id),
              );

              if (expanded) {
                const { data } = await getIndicatorList({
                  ...searchParamsRef.current,
                  id: record.id,
                });
                record.children = data.data.map(indicator => ({
                  ...indicator,
                  children: indicator.isLeaf ? undefined : [],
                }));
                setIndicatorList([...indicatorList]);
              }
            } finally {
              setLoading(false);
            }
          },
        }}
      />
    </div>
  );
};

export default ESGIndicatorLib;
