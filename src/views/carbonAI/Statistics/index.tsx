import { Button, Form, TableColumnsType } from 'antd';
import moment from 'dayjs';
import { FC, useEffect, useMemo, useState } from 'react';

import { downloadFile } from '@/components/DownLoadFile';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { Toast } from '@/utils/verifty';
import SearchForm from '@/views/components/SearchForm';

import ExportModal from './ExportModal';
import {
  LIKE_STATUS,
  LIKE_STATUS_LABEL,
  TIME_TYPE,
  TIME_TYPE_LABEL,
} from './constant';
import styles from './index.module.less';
import { exportQaList, getEnumList, getQaList, getStatistics } from './service';
import { SearchParams, Statistics as StatisticsType } from './type';

type LikeStatus = typeof LIKE_STATUS;

const Statistics: FC = () => {
  const [searchParams, setSearchParams] = useState<SearchParams>({
    timeType: TIME_TYPE.THREE_MONTH,
  });

  const [statistics, setStatistics] = useState<StatisticsType>({});

  const [pager, setPager] = useState({ pageNum: 1, pageSize: 10 });

  const [exportModalOpen, setExportModalOpen] = useState(false);

  const [suggestionTypeList, setSuggestionTypeList] = useState<
    { value: number; label: string }[]
  >([]);

  const [userSourceList, setUserSourceList] = useState<
    { value: number; label: string }[]
  >([]);

  const [form] = Form.useForm();

  const timeType = Form.useWatch('timeType', form);

  const formList = useMemo(() => {
    const searchFormList = [
      {
        name: 'timeType',
        label: '时间范围',
        type: 'Select' as const,
        placeholder: '请选择',
        props: {
          allowClear: false,
        },
        searchOptionData: Object.values(TIME_TYPE).map(timeTypeValue => ({
          value: timeTypeValue,
          label: TIME_TYPE_LABEL[timeTypeValue],
        })),
      },
      {
        name: 'timeRange',
        label: '',
        type: 'selectTimck' as const,
        rules: [{ required: true }],
      },
      {
        name: 'userSourceList',
        label: '来源',
        type: 'Select' as const,
        props: {
          mode: 'multiple',
        },
        searchOptionData: userSourceList,
      },
      {
        name: 'likeStatusList',
        label: '点赞/点踩',
        type: 'Select' as const,
        props: {
          mode: 'multiple',
        },
        searchOptionData: Object.values(LIKE_STATUS).map(status => ({
          value: status,
          label: LIKE_STATUS_LABEL[status],
        })),
      },
      {
        name: 'suggestionTypeList',
        label: '意见反馈类型',
        type: 'Select' as const,
        props: {
          className: styles.suggestSelect,
          mode: 'multiple',
        },
        searchOptionData: suggestionTypeList,
      },
      {
        name: 'searchAccount',
        label: '账号',
      },
    ];

    if (timeType !== TIME_TYPE.CUSTOM) {
      searchFormList.splice(1, 1);
    }
    return searchFormList;
  }, [timeType, userSourceList, suggestionTypeList]);

  const columns: TableColumnsType = [
    {
      title: '序号',
      width: 90,
      dataIndex: '__No__',
      fixed: 'left',
      render: (text, record, index) =>
        (pager.pageNum - 1) * pager.pageSize + index + 1,
    },
    {
      title: '账号',
      width: 180,
      dataIndex: 'account',
    },
    {
      title: '用户昵称',
      width: 120,
      dataIndex: 'nickName',
    },
    {
      title: '会话id',
      width: 240,
      dataIndex: 'topicId',
    },
    {
      title: '问题',
      width: 300,
      dataIndex: 'userContent',
    },
    {
      title: '回答',
      width: 1000,
      dataIndex: 'aiContent',
    },
    {
      title: '点赞/点踩',
      width: 120,
      dataIndex: 'likeStatus',
      render: likeStatus =>
        LIKE_STATUS_LABEL[likeStatus as LikeStatus[keyof LikeStatus]] ?? '-',
    },
    {
      title: '意见反馈类型',
      width: 300,
      dataIndex: 'suTypeDesc',
    },
    {
      title: '更多反馈',
      width: 300,
      dataIndex: 'suContent',
    },
    {
      title: '提问时间',
      width: 240,
      fixed: 'right',
      dataIndex: 'createTime',
    },
    {
      title: '来源',
      width: 90,
      fixed: 'right',
      dataIndex: 'userSource',
      render: userSourceVal =>
        userSourceList.find(userSource => userSource.value === userSourceVal)
          ?.label || '-',
    },
  ];

  const onSearch = (formSearchParams: SearchParams) => {
    let { timeType: searchTimeType, timeRange } = formSearchParams;

    searchTimeType = searchTimeType ?? TIME_TYPE.THREE_MONTH;

    if (searchTimeType === TIME_TYPE.CUSTOM && timeRange instanceof Array) {
      timeRange = timeRange.map(time => moment(time).format('YYYY-MM-DD'));
    }

    setSearchParams({
      ...formSearchParams,
      timeType: searchTimeType,
      timeRange,
    });
  };

  const onExport = async (exportParams: SearchParams) => {
    const { data } = await exportQaList(exportParams);

    Toast('success', '导出成功');
    downloadFile('', data.data);
    setExportModalOpen(false);
  };

  useEffect(() => {
    getStatistics(searchParams).then(({ data }) => {
      setStatistics(data.data);
    });
  }, [searchParams, pager]);

  useEffect(() => {
    getEnumList({ enumName: 'suggestionType' }).then(({ data }) => {
      setSuggestionTypeList(
        (data.data || []).map(({ code, name }) => {
          return { value: code, label: name };
        }),
      );
    });

    getEnumList({ enumName: 'userSource' }).then(({ data }) => {
      setUserSourceList(
        (data.data || []).map(({ code, name }) => {
          return { value: code, label: name };
        }),
      );
    });
  }, []);
  return (
    <div>
      <SearchForm
        className={styles.searchForm}
        form={form}
        initialValues={{ timeType: TIME_TYPE.THREE_MONTH }}
        formList={formList}
        onSearch={onSearch}
      />

      <div className={styles.header}>
        <div>
          <span className={styles.statisticsCount}>
            账号数：{statistics.accountNum}
          </span>
          <span className={styles.statisticsCount}>
            问题数：{statistics.questionNum}
          </span>
          <span className={styles.statisticsCount}>
            点赞数：{statistics.likeNum}
            {!!statistics.likeRate && `（${statistics.likeRate}%）`}
          </span>
          <span className={styles.statisticsCount}>
            点踩数：{statistics.dislikeNum}
            {!!statistics.dislikeRate && `（${statistics.dislikeRate}%）`}
          </span>
        </div>
        <Button type='link' onClick={() => setExportModalOpen(true)}>
          导出
        </Button>
      </div>
      <CommonTable
        rowKey='id'
        searchParams={searchParams}
        columns={columns}
        scroll={{ x: 1200 }}
        fetchApi={params => {
          const { page: pageNum, size: pageSize } = params;
          setPager({
            pageNum,
            pageSize,
          });

          return getQaList({
            ...searchParams,
            pageNum,
            pageSize,
          });
        }}
        returnFetchApi={(resp: Awaited<ReturnType<typeof getQaList>>) => {
          return {
            data: resp.data.data.list,
            count: resp.data.data.total,
          };
        }}
      />
      <ExportModal
        open={exportModalOpen}
        exportParams={searchParams}
        userSourceList={userSourceList}
        suggestionTypeList={suggestionTypeList}
        onCancel={() => setExportModalOpen(false)}
        onConfirm={onExport}
      />
    </div>
  );
};

export default Statistics;
