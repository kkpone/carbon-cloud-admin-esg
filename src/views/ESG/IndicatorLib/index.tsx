/* eslint-disable react/no-unstable-nested-components */
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { ProTable, ActionType } from '@ant-design/pro-components';
import { Button, Menu, Modal, Tag, Tooltip } from 'antd';
import { isNil, omit } from 'lodash-es';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  addTopic,
  deleteIndicator,
  deleteTopic,
  editTopic,
  getIndicatorList,
  getTopicList,
  syncCompanyIndicator,
  toggleIndicatorStatus,
} from './service';
import { Indicator, Topic, TopicGroup } from './type';
import { getAllFrameworkIndicatorTree } from '../components/IndicatorDetails/service';
import SyncCompanyModal from '../components/SyncOrgModal';
import TopicModal from '../components/TopicModal';
import {
  ESG_DIMENSION_COLOR,
  ESG_DIMENSION_LABEL,
  FRAMEWORK_INDICATOR_NATURE_LABEL,
  INDICATOR_NATURE_TYPE,
  INDICATOR_NATURE_TYPE_LABEL,
  INDICATOR_STATUS,
  INDICATOR_STATUS_LABEL,
} from '../constant';

const totalId = '0';

const ESGIndicatorLib: FC = () => {
  const tableRef = useRef<ActionType>();
  const pageRef = useRef<HTMLDivElement>(null);

  const [topicList, setTopicList] = useState<TopicGroup[]>([]);

  const [indicatorList, setIndicatorList] = useState<Indicator[]>([]);

  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);

  const [syncModalOpen, setSyncModalOpen] = useState(false);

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
  }>({ open: false });

  const [standardList, setStandardList] = useState<Record<string, any>[]>([]);

  const history = useHistory();

  const onTopicModalClose = () => {
    setTopicModalProps({ open: false, id: undefined, moduleType: undefined });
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
        queryTopic({ setFirstTopic: menuId.ids[1] === topic.id });
      },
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
      <SyncCompanyModal
        open={syncModalOpen}
        onCancel={() => setSyncModalOpen(false)}
        onConfirm={async ids => {
          await syncCompanyIndicator(ids);
          Toast('success', '操作成功');
          setSyncModalOpen(false);
        }}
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
        search={{
          labelWidth: 'auto',
          defaultCollapsed: false,
          optionRender(searchConfig, props, dom) {
            return [
              ...dom,
              <Button
                type='primary'
                onClick={() => {
                  history.push({
                    pathname: RouteMaps.ESGIndicatorAdd,
                    search: `?parentIds=${menuId.ids}`,
                  });
                }}
              >
                新增
              </Button>,
              <Button type='primary' onClick={() => setSyncModalOpen(true)}>
                同步
              </Button>,
            ];
          },
        }}
        columns={[
          {
            dataIndex: 'code',
            title: '指标编码',
            width: 130,
            fixed: 'left',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            dataIndex: 'name',
            title: '指标名称',
            width: 240,
            fixed: 'left',
            ellipsis: true,
          },
          {
            dataIndex: 'topicIdStr',
            title: '所属议题',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            dataIndex: 'esgDimension',
            title: 'ESG维度',
            width: 100,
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
            valueType: 'select',
            fieldProps: {
              options: standardList,
              mode: 'multiple',
            },
            ellipsis: true,
          },
          {
            dataIndex: 'indicatorType',
            title: '采集形态',
            valueType: 'select',
            fieldProps: {
              options: Object.values(INDICATOR_NATURE_TYPE).map(value => ({
                value,
                label: INDICATOR_NATURE_TYPE_LABEL[value],
              })),
            },
            ellipsis: true,
            render: (_, record) =>
              INDICATOR_NATURE_TYPE_LABEL[record.indicatorType],
          },
          {
            dataIndex: 'nature',
            title: '指标性质',
            width: 96,
            hideInSearch: true,
            render: (_, record) =>
              record.nature
                ? FRAMEWORK_INDICATOR_NATURE_LABEL[record.nature]
                : '-',
          },
          {
            dataIndex: 'indicatorCategory',
            title: '指标类型',
            width: 100,
            hideInSearch: true,
            render: (_, record) => record.indicatorCategory || '-',
          },
          {
            dataIndex: 'orderNum',
            title: '排序',
            hideInSearch: true,
          },
          {
            dataIndex: 'status',
            title: '状态',
            valueType: 'select',
            ellipsis: true,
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
            hideInSearch: true,
            ellipsis: true,
          },
          {
            dataIndex: 'updateTime',
            title: '更新时间',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            dataIndex: 'operate',
            width: 240,
            title: '操作',
            hideInSearch: true,
            fixed: 'right',
            ellipsis: true,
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
        virtual
        scroll={{ x: 1200, y: tableScrollY }}
        tableRender={(_, dom, { table }) => {
          return (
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
                        </div>
                      ),
                      children: group.topicList?.map(topic => {
                        const { id, name, inSignificance, outSignificance } =
                          topic;
                        const topicId = `${id}`;
                        return {
                          key: topicId,
                          label: (
                            <div className={styles.subjectItem}>
                              <Tooltip
                                title={
                                  <>
                                    <div>{name}</div>
                                    <div>内部重要性：{inSignificance}</div>
                                    <div>外部重要性：{outSignificance}</div>
                                  </>
                                }
                              >
                                <span className={styles.topicName}>{name}</span>
                              </Tooltip>
                              <div>
                                <EditOutlined
                                  className={styles.subjectBtn}
                                  onClick={e => {
                                    e.stopPropagation();
                                    setTopicModalProps({
                                      open: true,
                                      id,
                                    });
                                  }}
                                />
                                <DeleteOutlined
                                  className={styles.subjectBtn}
                                  onClick={e => {
                                    e.stopPropagation();
                                    onTopicDelete(topic);
                                  }}
                                />
                              </div>
                            </div>
                          ),
                        };
                      }),
                    };
                  }),
                ]}
                onSelect={({ keyPath }) => {
                  setMenuId({ ids: [...keyPath].reverse(), isGroup: false });
                }}
              />
              {table}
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
