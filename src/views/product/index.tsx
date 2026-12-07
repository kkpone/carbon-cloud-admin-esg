/**
 * @file 模型数据管理
 */
import Style from '@styles/UserIndex.module.scss';
import { Table, Button, Modal, Select } from 'antd';
import { useMemo, useCallback, useEffect, useState, memo } from 'react';
import { useHistory } from 'react-router-dom';

import {
  classifyModelProcesscp,
  classifyModelProcessdeleteById,
  classifyModuleTable,
  classifyqueryByPage,
  cpList,
} from '@/api/api';
import { IconFont } from '@/components/IconFont';
import Permission from '@/utils/permission';
import VerifyUtils from '@/utils/verifty';

import { getRest } from './views/indexJson';
import BaseTable from '../../components/BaseTable';
import { ProductTableList } from '../auth/user/productType';
import PageWrap from '../components/PageWrap';
import SearchForm, { SearchFormItem } from '../components/SearchForm';

const { Option } = Select;

function ProductIndex() {
  const [tatal, setTotal] = useState({
    total: 0,
  });
  const [copyname, setcopyname] = useState<any>('');
  const [searchParams, setSearchParams] = useState({
    classifyId: '',
    industryId: '',
    moduleName: '',
    page: 1,
    size: 10,
  });
  const [copyModel, setCopyModel] = useState({
    visible: false,
    confirmLoading: false,
    id: '',
    list: [],
    checkid: '',
  });
  const UserButton = memo(
    ({
      index,
      onButtonClick,
      record,
    }: {
      index: number;
      record: ProductTableList;
      onButtonClick: (
        type: string,
        index: number | string,
        UserId?: number | string,
        Status?: string | number,
      ) => void;
    }) => (
      <>
        <Permission flag='product:model:copy'>
          <Button
            size='small'
            style={{ marginRight: '10px' }}
            disabled={record.delflag !== 0}
            onClick={() => {
              console.log(index);
              // window.location.href = `/auth/user/checkUser?check=${Number(
              //   record.id,
              // )}`;
              setcopyname(record?.classifyName);
              onButtonClick('edit', Number(record.id));
            }}
            type='link'
          >
            复制
          </Button>
        </Permission>
        <Permission flag='product:model:forbidden'>
          <Button
            size='small'
            style={{ marginRight: '10px' }}
            onClick={() => {
              console.log(record);

              onButtonClick(
                'remove',
                Number(record.id),
                '',
                Number(record.delflag),
              );
            }}
            type='link'
          >
            {record.delflag === 0 ? '禁用' : '启用'}
          </Button>
        </Permission>
      </>
    ),
  );
  // 选择框
  const SelectArea = (
    data: any[],
    placeholder: string,
    label: string,
    value: string,
  ) => (
    <Select
      style={{ width: 160 }}
      className={Style.searcher}
      placeholder={`请选择${placeholder}`}
      onChange={val => {
        if (placeholder === '分类名称') {
          classifyqueryByPage({ page: 1, size: 100, industryId: val }).then(
            (res: any) => {
              console.log(res);
              setSearch({
                ...search,
                classify: res.data.data,
              });
            },
          );
        }
      }}
    >
      {data.length > 0
        ? data.map((item: any) => (
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            <Option key={item[value]} value={item[value]}>
              {item[label]}
            </Option>
          ))
        : ''}
    </Select>
  );
  // 选择框数据
  const [search, setSearch] = useState({
    industry: [{ industryId: '', industryName: '' }],
    classify: [
      {
        classifyId: 0,
        classifyName: '',
        page: null,
        size: null,
      },
    ],
    module: [],
  });
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'industryId',
        placeholder: '请选择分类',
        label: '分类：',
        render: SelectArea(
          search.industry,
          '分类名称',
          'industryName',
          'industryId',
        ),
      },
      {
        name: 'classifyId',
        placeholder: '请选择产品',
        label: '产品',
        render: SelectArea(
          search.classify,
          '产品',
          'classifyName',
          'classifyId',
        ),
      },
      {
        name: 'moduleName',
        placeholder: '请选择适用模块',
        label: '适用模块：',
        render: SelectArea(
          search.module,
          '适用模块',
          'moduleName',
          'moduleName',
        ),
      },
    ],
    [search],
  );
  const history = useHistory();
  // const [editVisible, setEditVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [userData, setuserData] = useState<{
    list: ProductTableList[];
  }>({
    list: [
      {
        id: 1,
      },
    ],
  });

  const initPageList = async () => {
    setLoading(false);
    await classifyModuleTable({ ...searchParams })
      .then((res: any) => {
        if (res.data.code !== 200 && res.data.code) {
          VerifyUtils.Toast('info', res.data.msg);
        }
        setuserData({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          list: res?.data.rows,
        });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        setTotal({ ...tatal, total: res.data.total });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    initPageList();
  }, [searchParams]);
  useEffect(() => {
    getRest().then((res: any) => {
      if (res.length > 0) {
        setSearch({
          // eslint-disable-next-line
          industry: res[0].data.data,
          // eslint-disable-next-line
          classify: [],
          // eslint-disable-next-line
          module: res[1].data.data,
        });
      }
    });
    sessionStorage.removeItem('recordSelect');
  }, []);

  const onButtonClick = useCallback(
    (
      type: string,
      index: number | string,
      UserId?: number | string,
      Status?: string | number,
    ) => {
      if (type === 'remove') {
        Modal.confirm({
          title: '提示',
          content: `确认${Status === 0 ? '禁用' : '启用'}该模块？`,
          onOk() {
            classifyModelProcessdeleteById({
              id: index,
              delflag: Status === 0 ? 1 : 0,
            }).then((res: any) => {
              if (res.data.code && res.data.code !== 200)
                VerifyUtils.Toast('info', res.data.data);
              else {
                VerifyUtils.Toast('success', res.data.msg);
                initPageList();
              }
            });
          },
          onCancel() {},
        });
      } else {
        cpList({ id: index }).then((res: any) => {
          if (res.data.code !== 200 && res.data.code)
            VerifyUtils.Toast('info', res.data.msg);
          setCopyModel({
            ...copyModel,
            visible: true,
            id: index as string,
            // eslint-disable-next-line
            list: res.data.data,
          });
        });
      }
    },
    [userData.list],
  );

  const onAddUser = useCallback(() => {
    history.push('/auth/user/addUser');
  }, []);

  const onTableChange = (e: any) => {
    // eslint-disable-next-line
    setSearchParams(searchParams => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      return { ...searchParams, page: e.current, size: e.pageSize };
    });
  };

  return (
    <PageWrap>
      {/* 查询表单 */}
      <div className={Style.account_search}>
        <SearchForm
          formList={formList}
          // actions={actions}
          onSearch={e => {
            setSearchParams({ ...e, page: 1, size: 10 });
          }}
          onClick={onAddUser}
        />
      </div>
      <div className={Style.account_bg}>
        <Permission flag='product:model:add'>
          <div
            className={Style.account_title}
            onClick={() => history.push('/product/index/addModel')}
          >
            <IconFont
              type='icon-icon-tianjia'
              style={{
                color: '#09C199',
                margin: '0 10px',
                cursor: 'pointer',
              }}
            />
            新建模型
          </div>
        </Permission>
        {/* 数据表格 */}
        <BaseTable<ProductTableList>
          data={{
            ...userData,
            page: {
              pageTotal: tatal.total,
              dataTotal: tatal.total,
              page: searchParams.page,
              size: searchParams.size,
            },
          }}
          onChange={onTableChange}
          loading={loading}
        >
          <Table.Column<ProductTableList>
            title='序号'
            dataIndex='userName'
            align='center'
            render={(text: string, record: any, index: number) => (
              <span>{(searchParams.page - 1) * 10 + index + 1}</span>
            )}
          />
          <Table.Column<ProductTableList>
            title='产品名称'
            dataIndex='classifyName'
            align='center'
          />
          <Table.Column<ProductTableList>
            title='分类名称'
            dataIndex='industryName'
            align='center'
          />
          <Table.Column<ProductTableList>
            title='适用模块'
            dataIndex='moduleName'
            align='center'
          />

          <Table.Column<ProductTableList>
            title='基础信息'
            dataIndex='postName'
            align='center'
            render={(text, record) => (
              <Permission flag='product:model:lca:edit'>
                <Button
                  type='link'
                  disabled={record.delflag !== 0}
                  onClick={() => {
                    history.push('/product/index/editModel');
                    sessionStorage.setItem('record', JSON.stringify(record));
                  }}
                >
                  编辑
                </Button>
              </Permission>
            )}
          />
          <Table.Column<ProductTableList>
            title='LCA数据'
            dataIndex='phonenumber'
            align='center'
            render={(text, record) => (
              // <Permission flag='product:list:lca:edit'>
              <Button
                type='link'
                disabled={record.delflag !== 0}
                onClick={() => {
                  history.push('/product/index/ProcessFlowConfiguration/Edit');
                  sessionStorage.setItem('record', JSON.stringify(record));
                }}
              >
                编辑
              </Button>
              // </Permission>
            )}
          />
          <Table.Column<ProductTableList>
            title='操作'
            align='center'
            render={(text, record, index) => (
              <UserButton
                record={record}
                index={index}
                onButtonClick={onButtonClick}
              />
            )}
          />
        </BaseTable>
      </div>
      <div>
        <Modal
          className={Style.submitFooter}
          title={copyModel.list.length === 0 ? '提示' : '选择所属产品'}
          open={copyModel.visible}
          footer={[
            <Button
              style={{
                display: copyModel.list.length === 0 ? 'none' : '',
              }}
              onClick={() => {
                setCopyModel({
                  ...copyModel,
                  visible: false,
                  id: '',
                  confirmLoading: false,
                });
                setcopyname('');
              }}
            >
              取消
            </Button>,
            <Button
              key='submit'
              type='primary'
              onClick={() => {
                if (copyModel.list.length === 0) {
                  setCopyModel({
                    ...copyModel,
                    visible: false,
                    id: '',
                    confirmLoading: false,
                  });
                  setcopyname('');
                } else {
                  console.log(copyModel);
                  if (copyModel.checkid !== '') {
                    classifyModelProcesscp({
                      id: copyModel.id,
                      classifyId: copyModel.checkid,
                    })
                      .then((Res: any) => {
                        if (Res.data.code && Res.data.code !== 200)
                          VerifyUtils.Toast('info', Res.data.data);
                        else {
                          VerifyUtils.Toast('success', Res.data.msg);
                          setcopyname('');
                          setCopyModel({
                            ...copyModel,
                            id: '',
                            checkid: '',
                            visible: false,
                          });
                          initPageList();
                        }
                        console.log(Res);
                      })
                      .catch(() => {});
                  } else {
                    VerifyUtils.Toast('info', '请选择所属产品');
                  }
                }
              }}
            >
              确定
            </Button>,
          ]}
          onOk={() => {}}
          confirmLoading={copyModel.confirmLoading}
          onCancel={() => {
            setCopyModel({
              ...copyModel,
              visible: false,
              id: '',
              confirmLoading: false,
            });
            setcopyname('');
          }}
        >
          {copyModel.list.length === 0 ? (
            <div style={{ textAlign: 'center', fontSize: '16px' }}>
              暂无可复制的产品
            </div>
          ) : (
            <Select
              placeholder='请选择'
              style={{ width: '100%' }}
              value={copyModel.checkid}
              onChange={e => setCopyModel({ ...copyModel, checkid: e })}
            >
              {copyModel.list.length > 0 && copyModel.list
                ? // eslint-disable-next-line array-callback-return
                  copyModel.list.map((item: any) => (
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                    <Option
                      disabled={item.classifyName === copyname}
                      value={item.classifyId}
                    >
                      {item.classifyName}
                    </Option>
                  ))
                : ''}
            </Select>
          )}
        </Modal>
      </div>
    </PageWrap>
  );
}

export default ProductIndex;
