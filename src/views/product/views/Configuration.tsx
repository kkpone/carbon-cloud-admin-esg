/**
 * @file 工艺流程配置
 */
import Style from '@styles/UserIndex.module.scss';
import {
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
  Modal,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';

import {
  processModel,
  processModeladd,
  processModeledit,
  processModelqueryByPage,
  queryByPage,
  queryDischargeModelsById,
} from '@/api/api';
import { IconFont } from '@/components/IconFont';
import Permission from '@/utils/permission';
import VerifyUtils from '@/utils/verifty';
import { User } from '@/views/auth/user/service';
import PageWrap from '@/views/components/PageWrap';
import './index.scss';
import SearchForm, { SearchFormItem } from '@/views/components/SearchForm';

import BaseTable from '../../components/BaseTable';

const { Option } = Select;
function Configuration() {
  const [searchParams, setSearchParams] = useState({
    industryId: '',
    moduleName: '',
    page: 1,
    size: 10,
  });
  // 选择框数据
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const [search, setSearch] = useState<{
    industry: any[];
  }>({
    industry: [],
  });
  // 选择框
  const SelectArea = useCallback(
    (data: any[], placeholder: string) => (
      <Select
        style={{ width: 160 }}
        className={Style.searcher}
        placeholder={`请选择${placeholder}`}
        // onChange={val => searchQuery(val as string, value)}
      >
        {data.map((item: any) => (
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          <Option value={item.industryId}>{item.industryName}</Option>
        ))}
      </Select>
    ),
    [search],
  );
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'modelName',
        placeholder: '请选择分类名称',
        label: '工艺流程名称：',
        render: (
          <Input
            placeholder='请输入工艺流程名称'
            maxLength={50}
            minLength={0}
          />
        ),
      },
      {
        name: 'industryId',
        placeholder: '请选择分类',
        label: '分类：',
        render: SelectArea(search.industry, '分类'),
      },
    ],
    [search],
  );
  const GetEmissionList = (id: string | number) => {
    processModelqueryByPage({ industryId: id })
      .then((res: any) => {
        console.log(res);
        if (res.data.code && res.data.code !== 200)
          VerifyUtils.Toast('info', res.data.msg);
        // eslint-disable-next-line
        setModelList({ ...ModelList, choieVisable: true, list: res.data.rows });
      })
      .catch(() => {});
  };
  const queryDischargeModelsByIds = (id: string | number) => {
    queryDischargeModelsById({ id })
      .then((res: any) => {
        console.log(res);
        if (res.data.code && res.data.code !== 200)
          VerifyUtils.Toast('info', res.data.msg);
        // eslint-disable-next-line
        setModelList({ ...ModelList, choieVisable: true, list: res.data.data });
      })
      .catch(() => {});
  };
  const [loading, setLoading] = useState(true);
  const [isModalVisible, SetisModalVisible] = useState({
    title: '新增',
    show: false,
    id: '',
    modelId: '',
  }); // 新增工艺流程
  const [ModelList, setModelList] = useState({
    choieVisable: false,
    list: [],
  });
  const [page, setPage] = useState<{
    pageNum: number;
    pageSize: number;
    total: number;
  }>({
    pageNum: 1,
    pageSize: 10,
    total: 0,
  });

  const [userData, setuserData] = useState<{
    list: any[];
  }>({
    list: [
      {
        userId: 1,
      },
    ],
  });
  const initPageList = async () => {
    setLoading(true);
    await processModel({ ...searchParams })
      .then((res: any) => {
        console.log(res, searchParams, 'ooooo');
        if (res.data.code && res.data.code !== 200)
          VerifyUtils.Toast('info', res.data.msg);
        else {
          // eslint-disable-next-line
          res?.data.rows.forEach((item: any) => {
            if (item.dischargeModels.length > 0) {
              // eslint-disable-next-line
              item.dischargeModelsList = [];
              // eslint-disable-next-line
              item.dischargeModels.forEach((atem: any) => {
                // eslint-disable-next-line
                if (atem.status === 1) {
                  // eslint-disable-next-line
                  item.dischargeModelsList.push(atem.modelName);
                }
              });
            }
          });
          setuserData({
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            list: res?.data.rows,
          });
          setPage({
            ...page,
            total: res.data.total,
          });
        }

        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        setLoading(false);
      })
      .catch(err => {
        console.log(err);
      });
  };
  const [form] = useForm();
  const UserButton = memo(
    ({
      index,
      onButtonClick,
      record,
    }: {
      index: number;
      record: any;
      onButtonClick: (
        type: string,
        index: number | string,
        UserId?: number | string,
        Status?: string | number,
      ) => void;
    }) => (
      <>
        <Permission flag='products:technology:edit'>
          <Button
            size='small'
            style={{ marginRight: '10px' }}
            disabled={record.delflag !== 0}
            onClick={() => {
              console.log(index, record);
              onButtonClick('edit', Number(record.userId));
              SetisModalVisible({
                ...isModalVisible,
                title: '编辑',
                show: true,
                id: record.id,
                modelId: record.modelId,
              });
              const arr: any[] = [];
              if (record.dischargeModels.length > 0) {
                // eslint-disable-next-line
                const id = record.dischargeModels;
                // eslint-disable-next-line
                id.forEach((item: any) => {
                  if (item.status === 1) arr.push(item.modelId);
                });
              }
              form.setFieldsValue({ ...record, dischargeModels: arr });
              // // eslint-disable-next-line
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
              queryDischargeModelsByIds(record.id);
            }}
            type='link'
          >
            编辑
          </Button>
        </Permission>
        <Permission flag='products:technology:forbidden'>
          <Button
            size='small'
            style={{ marginRight: '10px' }}
            onClick={() => {
              Modal.confirm({
                title: '提示',
                content: `确认${
                  record.delflag === 0 ? '禁用' : '启用'
                  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                }工艺流程：${record.modelName}`,
                onOk() {
                  processModeledit({
                    id: record.id,
                    modelId: record.modelId,
                    delflag: record.delflag === 0 ? 1 : 0,
                  })
                    .then((res: any) => {
                      console.log(res);
                      if (res.data.code && res.data.code !== 200)
                        VerifyUtils.Toast('info', res.data.msg);
                      else {
                        initPageList();
                      }
                    })
                    .catch(() => {});
                  console.log(record);
                },
                onCancel() {},
              });
            }}
            type='link'
          >
            {record.delflag === 0 ? '禁用' : '启用'}
          </Button>
        </Permission>
      </>
    ),
  );

  // 新增工艺流程
  const Addworkmanship = (e: any) => {
    const newlist = ModelList.list;
    // eslint-disable-next-line
    const res = { ...e, dischargeModels: newlist, id: isModalVisible.id };
    processModeladd({
      ...res,
      modelId: isModalVisible.title === '新增' ? '' : isModalVisible.modelId,
    })
      .then((resu: any) => {
        if (resu.data.code && resu.data.code !== 200)
          VerifyUtils.Toast('info', resu.data.msg);
        else {
          form.resetFields();
          SetisModalVisible({ ...isModalVisible, show: false, id: '' });
          VerifyUtils.Toast('success', resu.data.msg);
          setModelList({ ...ModelList, list: [], choieVisable: false });
          initPageList();
        }
      })
      .catch(() => {});
    // console.log(e, newlist, res);
  };
  useEffect(() => {
    initPageList();
  }, [searchParams]);
  useEffect(() => {
    queryByPage({ page: 1, size: 100 }).then((Res: any) => {
      if (Res.data.code && Res.data.code !== 200)
        VerifyUtils.Toast('info', Res.data.msg);
      else {
        setSearch({
          // eslint-disable-next-line
          industry: Res.data.data,
        });
      }
    });
  }, []);
  return (
    <PageWrap>
      <div>
        <div className={Style.account_search}>
          <SearchForm
            formList={formList}
            // actions={actions}
            onSearch={e => {
              console.log(Object.keys(e));
              setSearchParams({ ...e, page: 1, size: 10 });
            }}
            onClick={() => {
              console.log('8585');
            }}
          />
        </div>
        <div className={Style.account_bg}>
          <Permission flag='products:technology:new'>
            <div
              className={Style.account_title}
              onClick={() =>
                SetisModalVisible({
                  ...isModalVisible,
                  title: '新增',
                  show: true,
                })
              }
            >
              <IconFont
                type='icon-icon-tianjia'
                style={{
                  color: '#09C199',
                  margin: '0 10px',
                  cursor: 'pointer',
                }}
              />
              新建工艺流程
            </div>
          </Permission>
          {/* 数据表格 */}
          <BaseTable
            data={{
              ...userData,
              page: {
                dataTotal: page.total,
                size: searchParams.size,
                page: searchParams.page,
              },
            }}
            onChange={(current: any) => {
              // eslint-disable-next-line @typescript-eslint/no-shadow
              setSearchParams(searchParams => ({
                ...searchParams,
                page: current.current,
                size: current.pageSize,
              }));
            }}
            loading={loading}
          >
            <Table.Column
              title='编号'
              dataIndex='userName'
              align='center'
              render={(text: string, record: any, index: number) => (
                <span>{(searchParams.page - 1) * 10 + index + 1}</span>
              )}
            />
            <Table.Column
              title='工艺流程'
              dataIndex='modelName'
              align='center'
            />
            <Table.Column
              title='排放过程'
              dataIndex='discharge'
              align='center'
              render={(text: any, record: any) => {
                let res = '';
                if (record.dischargeModelsList)
                  // eslint-disable-next-line
                  res = record.dischargeModelsList.join('、');
                // eslint-disable-next-line
                // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                return res;
              }}
            />
            <Table.Column<User>
              title='操作'
              align='center'
              render={(text, record, index) => (
                <UserButton
                  record={record}
                  index={index}
                  onButtonClick={() => {}}
                />
              )}
            />
          </BaseTable>
        </div>
      </div>
      <Modal
        className='Configuration'
        title={`${isModalVisible.title}工艺流程`}
        open={isModalVisible.show}
        footer={null}
        closable={false}
        width='800px'
        onOk={() => {}}
        onCancel={() => {}}
      >
        <Form
          form={form}
          labelCol={{ span: 4 }}
          labelAlign='left'
          onValuesChange={e => {
            if (e.industryId) GetEmissionList(e.industryId);
          }}
          onFinish={e => Addworkmanship(e)}
        >
          <Form.Item
            label='行业选择：'
            name='industryId'
            rules={[{ required: true, message: '请选择行业' }]}
          >
            <Select placeholder='请选择行业'>
              {search.industry && search.industry.length > 0
                ? search.industry.map((item: any) => (
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                    <Option value={item.industryId}>{item.industryName}</Option>
                  ))
                : ''}
            </Select>
          </Form.Item>
          <Form.Item
            label='排序：'
            name='ordernum'
            rules={[{ required: true, message: '排序不能为空' }]}
          >
            <InputNumber
              placeholder='请输入'
              min={0}
              max={20}
              maxLength={50}
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item
            label='工艺流程名称：'
            name='modelName'
            rules={[{ required: true, message: '工艺流程名称不能为空' }]}
          >
            <Input
              minLength={0}
              maxLength={50}
              placeholder='请输入工艺流程名称'
            />
          </Form.Item>
          <Form.Item
            label='排放过程选择：'
            name='dischargeModels'
            style={{
              display: ModelList.choieVisable === true ? '' : 'none',
            }}
            rules={[{ required: true, message: '请选择排放过程' }]}
          >
            <Checkbox.Group
              value={form.getFieldsValue().dischargeModels}
              style={{ width: '100%' }}
              onChange={(e: any) => console.log(e)}
            >
              {ModelList.list.map((item: any) => (
                // eslint-disable-next-line
                <Checkbox
                  value={item.modelId}
                  onChange={e => {
                    const { list } = ModelList;
                    list.forEach(
                      // eslint-disable-next-line
                      (item: {
                        modelId: number | string;
                        status: number | string;
                      }) => {
                        if (item.modelId === e.target.value) {
                          if (e.target.checked) {
                            // eslint-disable-next-line
                            item.status = 1;
                          } else {
                            // eslint-disable-next-line
                            item.status = 0;
                          }
                        }
                      },
                    );
                  }}
                >
                  {item.modelName}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </Form.Item>
          <Form.Item>
            <Button
              className='Configuration_submit Configuration_submit_submit'
              onClick={() => {
                form.resetFields();
                setModelList({ ...ModelList, choieVisable: false });
                SetisModalVisible({
                  ...isModalVisible,
                  title: '',
                  show: false,
                  id: '',
                });
              }}
            >
              取消
            </Button>
            <Button
              className='Configuration_submit '
              htmlType='submit'
              type='primary'
            >
              确定
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </PageWrap>
  );
}
export default Configuration;
