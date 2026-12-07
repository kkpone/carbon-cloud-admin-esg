import Style from '@styles/UserIndex.module.scss';
import { Table, Button, Select, Cascader, PaginationProps } from 'antd';
import copyToClipboard from 'copy-to-clipboard';
import { useMemo, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { IconFont } from '@/components/IconFont';
import Permission from '@/utils/permission';
import useSyncCallback from '@/utils/useSyncCallback';
import VerifyUtils, { Toast } from '@/utils/verifty';
import TextWidthOverflow from '@/views/components/byWidth';

import {
  apiClewList,
  Parmas,
  apiClewSource,
  EnumList,
  ClewListType,
} from './service';
import BaseTable from '../../components/BaseTable';
import PageWrap from '../components/PageWrap';
import SearchForm, { SearchFormItem } from '../components/SearchForm';

const { Option } = Select;

function ProductIndex() {
  const [tatal, setTotal] = useState({
    total: 0,
  });
  const [searchParams, setSearchParams] = useState<Parmas>({
    orgName: '',
    clientName: '',
    phonenumber: '',
    clewId: null,
    sourceTypeFormat: null,
    createType: null,
    beginTime: '',
    endTime: '',
    pageNum: 1,
    pageSize: 10,
  });
  const [options, setOptions] = useState<
    {
      label: string;
      value: string;
      children: { label: string; value: string }[];
    }[]
  >([]);
  // 选择框
  const SelectArea = (placeholder: string) => {
    interface SeletType {
      name: string;
      id: number | null;
    }
    const selectOpts: SeletType[] = [
      { name: '全部创建方式', id: null },
      { name: '员工创建', id: 1 },
      { name: '客户提交', id: 0 },
    ];
    return (
      <Select
        style={{ width: '100%' }}
        className={Style.searcher}
        placeholder={`请选择${placeholder}`}
        // onChange={val => {
        //   console.log(val);
        // }}
      >
        {selectOpts.map((item: SeletType) => {
          return (
            <Option key={item?.id} value={item?.id}>
              {item?.name}
            </Option>
          );
        })}
      </Select>
    );
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [childKey, setchildKey] = useState<[string]>(['']);
  const renderCascader = (placeholder: string) => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises

    const onChange = (value: any, selectOpt: any[]) => {
      const childKeys: any = [];
      selectOpt?.forEach((item: string | any[]) => {
        if (item.length === 1) {
          // eslint-disable-next-line
          item[0].children?.forEach((ite: { value: string }) => {
            // eslint-disable-next-line
            childKeys.push(ite.value);
          });
        } else if (item.length === 2) {
          // eslint-disable-next-line
          childKeys.push(item[1].value);
        }
      });

      setchildKey(childKeys as [string]);
    };

    return (
      <Cascader
        style={{ width: '100%' }}
        options={options}
        placeholder={placeholder}
        onChange={onChange}
        multiple
        maxTagCount='responsive'
      />
    );
  };

  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'sourceTypeFormat',
        placeholder: '请选择渠道来源',
        label: '渠道来源：',
        render: renderCascader('渠道来源'),
      },
      {
        name: 'orgName',
        placeholder: '请输入组织名称',
        label: '组织名称：',
      },
      {
        name: 'beginTime',
        placeholder: '请选择创建时间',
        label: '创建时间：',
        type: 'selectTimck',
      },
      {
        name: 'clientName',
        label: '客户姓名：',
        placeholder: '请输入客户姓名',
      },
      {
        name: 'phonenumber',
        placeholder: '请输入客户手机号',
        label: '手机号：',
      },
      {
        name: 'clewId',
        placeholder: '请输入线索ID',
        label: '线索ID：',
      },
      {
        name: 'createType',
        placeholder: '请选择适用模块',
        label: '创建方式：',
        render: SelectArea('创建方式'),
      },
    ],
    [options],
  );
  const history = useHistory();
  // const [editVisible, setEditVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [userData, setuserData] = useState<{
    list: ClewListType[];
  }>({ list: [] });

  const initPageList = async () => {
    setLoading(false);
    await apiClewList(searchParams)
      .then((res: any) => {
        // console.log('res', res);
        if (res.data.code !== 200 && res.data.code) {
          VerifyUtils.Toast('info', res.data.msg as string);
        }
        setuserData({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          list: res.data.rows,
        });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        setTotal({ ...tatal, total: res.data.total });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        setLoading(false);
      })
      .catch(() => {
        VerifyUtils.Toast('error', '网络错误');
      });
  };
  const UseSyncCallbackFn = useSyncCallback(initPageList);

  const getDicList = () => {
    apiClewSource().then(
      ({ data }) => {
        const labels = data.data.map((item: EnumList) => {
          return {
            label: item.dictLabel,
            value: item.dictValue,
            children: item.enumList.map((ite: EnumList) => {
              return {
                label: ite.dictLabel,
                value: ite.dictValue,
              };
            }),
          };
        });
        setOptions(labels);
      },
      () => {},
    );
  };
  useEffect(() => {
    getDicList();
    initPageList();
  }, []);

  const onTableChange = (e: PaginationProps) => {
    setSearchParams(pre => ({
      ...pre,
      pageNum: e.current || 1,
      pageSize: e.pageSize || 10,
    }));
    UseSyncCallbackFn();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  };

  return (
    <PageWrap>
      {/* 查询表单 */}
      <Permission flag='system:clew:list'>
        <div className={Style.account_search}>
          <SearchForm
            formList={formList}
            // actions={actions}
            onSearch={e => {
              // eslint-disable-next-line
              const rangeValue = e?.beginTime;
              /* eslint-disable */
              const {
                orgName,
                clientName,
                phonenumber,
                createType,
                clewId,
                sourceTypeFormat,
              } = e;
              setSearchParams({
                orgName,
                clientName,
                phonenumber,
                clewId,
                createType,
                sourceTypeFormat:
                  (sourceTypeFormat && childKey?.join(',')) || null,
                beginTime: rangeValue?.[0]?.format('YYYY-MM-DD') || null,
                endTime: rangeValue?.[1]?.format('YYYY-MM-DD') || null,
                pageNum: 1,
                pageSize: 10,
              });
              UseSyncCallbackFn();
              /* eslint-enable */
            }}
            onClick={() => {}}
          />
        </div>
        <div className={Style.account_bg}>
          <Permission flag='system:clew:add'>
            <div
              className={Style.account_title}
              onClick={() => history.push('/threadManage/addThread')}
            >
              <IconFont
                type='icon-icon-tianjia'
                style={{
                  color: '#09C199',
                  margin: '0 10px',
                  cursor: 'pointer',
                }}
              />
              新增线索
            </div>
          </Permission>
          {/* 数据表格 */}
          <BaseTable<ClewListType>
            data={{
              ...userData,
              page: {
                pageTotal: tatal.total,
                dataTotal: tatal.total,
                page: searchParams.pageNum,
                size: searchParams.pageSize,
              },
            }}
            onChange={onTableChange}
            loading={loading}
          >
            <Table.Column<ClewListType>
              title='线索ID'
              dataIndex='clewId'
              align='center'
            />
            <Table.Column<ClewListType>
              title='客户姓名'
              dataIndex='clientName'
              align='center'
            />
            <Table.Column<ClewListType>
              title='联系电话'
              dataIndex='phonenumber'
              align='center'
            />
            <Table.Column<ClewListType>
              title='渠道来源'
              dataIndex='sourceType'
              align='center'
            />
            <Table.Column<ClewListType>
              title='导流渠道'
              dataIndex='sourceChannel'
              align='center'
            />
            <Table.Column<ClewListType>
              title='导流关键词'
              dataIndex='sourceKeyword'
              align='center'
            />
            <Table.Column<ClewListType>
              title='导流页面'
              width={200}
              dataIndex='sourcePage'
              align='center'
              render={text => (
                <TextWidthOverflow
                  onClick={() => {
                    const copySuccess = copyToClipboard(text);
                    if (copySuccess) {
                      Toast('success', '复制成功');
                    } else {
                      Toast('error', '复制失败');
                    }
                  }}
                  value={
                    text && text.length > 200
                      ? `${text.slice(0, 200)}...，点击可复制完整内容`
                      : text
                  }
                  width={200}
                />
              )}
            />
            <Table.Column<ClewListType>
              title='组织名称'
              dataIndex='orgName'
              align='center'
            />
            <Table.Column<ClewListType>
              title='创建方式'
              dataIndex='createType'
              align='center'
            />
            <Table.Column<ClewListType>
              title='创建人/时间'
              align='center'
              render={(text, record) => (
                <>
                  <p>{record?.nickName}</p>
                  <p>{record?.createTimeFormat}</p>
                </>
              )}
            />
            <Table.Column<ClewListType>
              title='操作'
              align='center'
              render={(text, record) => (
                <Permission flag='system:clew:query'>
                  <Button
                    type='link'
                    onClick={() => {
                      // console.log(record, val);
                      window.open(
                        `/threadManage/threadDetail?id=${record.clewId}`,
                        '_blank',
                      );
                      // history.push(
                      //   `/threadManage/threadDetail?id=${record.clewId}`,
                      // );
                    }}
                  >
                    详情
                  </Button>
                </Permission>
              )}
            />
          </BaseTable>
        </div>
      </Permission>
    </PageWrap>
  );
}

export default ProductIndex;
