/*
 * @@description:导入因子
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-11-22 14:13:52
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-02-16 10:52:13
 */

import { Button, Modal, Popconfirm, Table, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { FormActions } from '@src/components/FormActions';
import useSyncCallback from '@src/utils/useSyncCallback';
import ImportFileHead from '@src/components/ImportFileHead';
import { RcFile, UploadFile } from 'antd/lib/upload';
import { UploadOutlined } from '@ant-design/icons';
import useUrlState from '@ahooksjs/use-url-state';
import { downloadFile } from '@/components/DownLoadFile';
import { Toast } from '@/utils/verifty';
import { useIndexColumn } from '@/utils/columns';
import {
  getProjectCreateFileImportlistApi,
  postFileImportCreateFactor,
} from '../service';
import { ProjectFactorAddFactorDetailUrlParams } from '../AddFactor/type';
import { apiMnumListALLByDictTypeBatch } from '../../service';

const SupplierDashboardPage = () => {
  const [urlParams] = useUrlState<ProjectFactorAddFactorDetailUrlParams>();

  const history = useHistory();
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploadVisible, setUploadVisible] = useState<boolean>(false);
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);
  const [upLoadState, setUpLoadState] = useState<
    'default' | 'success' | 'error'
  >('default'); // 'none'|'success'|'error'
  const [tableList, setTableList] = useState<any>([]);

  // const state = [
  //   { name: '中', className: 'woring btn-base' },
  //   { name: '成功', className: 'succsse btn-base' },
  //   { name: '失败', className: 'error btn-base' },
  // ];

  const hisotryColumns: any = [
    {
      title: '文件名称',
      fixed: 'left',
      dataIndex: 'name',
      width: 240,
    },
    {
      title: '总条数',
      dataIndex: 'total',
      width: 100,
      render: (txt: number) => <div>{txt}</div>,
    },
    {
      title: '导入条数',
      dataIndex: 'success',
      width: 100,
      render: (txt: number) => <div>{txt}</div>,
    },
    {
      title: '异常条数',
      width: 100,
      dataIndex: 'fail',
      render: (txt: number) => <div style={{ color: '#EC5B56' }}>{txt}</div>,
    },
    {
      title: '状态',
      width: 120,
      dataIndex: 'statusDesc',
      // render: (status: number) => (
      //   <span className={state[status]?.className}>
      //     导入{state[status]?.name}
      //   </span>
      // ),
    },
    {
      title: '操作人',
      width: 90,
      dataIndex: 'createUser',
      render: (txt: string) => <div>{txt}</div>,
    },
    {
      title: '导入时间',
      width: 190,
      dataIndex: 'createTime',
      render: (txt: string) => <div>{txt}</div>,
    },

    {
      title: '操作',
      width: 180,
      fixed: 'right',
      dataIndex: 'supplyQuantity',
      render: (txt: string, record: any) => (
        <>
          <Button
            type='link'
            onClick={() => {
              record.url && downloadFile(record.name, record.url);
            }}
          >
            导入文件
          </Button>
          {!(record.statusDesc === '全部导入成功') ? (
            <Button
              type='link'
              onClick={() => {
                downloadFile(record.name, record.failUrl);
              }}
            >
              异常数据
            </Button>
          ) : (
            ''
          )}
        </>
      ),
    },
  ];

  const getList = async () => {
    const data = {
      pageNum: page.current,
      pageSize: page.pageSize,
      type: 3,
      itemId: urlParams?.itemId || '',
      itemTemporaryId: urlParams?.itemTemporaryId || '',
    };
    setPage(value => {
      data.pageNum = value.current;
      return value;
    });
    const res: any = await getProjectCreateFileImportlistApi(data);
    setPage(value => ({ ...value, total: res.data.total }));
    const list = res.data.rows;
    setTableList(list);
  };
  const asnycGetList = useSyncCallback(getList);

  const historyTable = () => (
    <Table
      columns={[...indexColumn, ...hisotryColumns]}
      scroll={{ y: 'calc(100vh - 483px)' }}
      dataSource={tableList}
      onChange={params => {
        setPage({
          ...page,
          pageSize: params?.pageSize || 1,
          current: params?.current || 10,
        });
        asnycGetList();
      }}
      pagination={{
        total: page.total,
        current: page.current,
        pageSize: page.pageSize,
      }}
    />
  );

  useEffect(() => {
    getList();
  }, []);
  useEffect(() => {
    const requestTimer = window.setInterval(() => {
      getList();
    }, 5000);
    return () => {
      window.clearInterval(requestTimer);
    };
  }, []);

  return (
    <div className='enterprise-carbon-account2'>
      <div className='importdis-box import-box'>
        <ImportFileHead
          fileType='application/vnd.ms-excel'
          upLoadState={upLoadState}
          onDownTemplateLoadHandle={() => {
            return apiMnumListALLByDictTypeBatch({
              dictTypes: `itemFactorTemplate,`,
            }).then(res => {
              downloadFile(
                '数值因子导入模版',
                res.data.data?.itemFactorTemplate?.[0]?.relatedValue || '',
              );
            });
          }}
          importTextOptions={{
            downText: '1、请下载数值因子导入模版，根据模版录入数据',
            upLoadText: '2、上传文件，支持格式为：xls、xlsx',
          }}
          onImportSuccessHandle={fileList => {
            // const formData = new FormData();
            // formData.append('file', fileList[0].originFileObj);
            return postFileImportCreateFactor({
              file: fileList[0].originFileObj,
              itemTemporaryId: urlParams?.itemTemporaryId || '',
              itemId: urlParams?.itemId || '',
            }).then(({ data }) => {
              if (data.code === 200) {
                setUpLoadState('success');
                Toast('success', '导入成功');
                getList();
                setTimeout(() => {
                  setUpLoadState('default');
                }, 1000);
              } else {
                if (data.code === 701) {
                  return Modal.confirm({
                    title: '提示',
                    content: (
                      <span>
                        存在与当前提交因子名称、发布机构或出版社、来源文件、发布年份、因子数值、因子单位完全一致的因子（详情见：
                        <a
                          href={data.data.url}
                          target='_blank'
                          rel='noreferrer'
                        >
                          我是异常数据文件.xlsx
                        </a>
                        ），请确认是否导入？
                      </span>
                    ),
                    okButtonProps: { type: 'primary' },
                    okText: '确认导入',
                    onOk: () => {
                      postFileImportCreateFactor({
                        file: fileList[0].originFileObj,
                        submitType: '1',
                        itemTemporaryId: urlParams?.itemTemporaryId || '',
                        itemId: urlParams?.itemId || '',
                      }).then(({ data }) => {
                        if (data.code === 200) {
                          setUpLoadState('success');
                          Toast('success', '导入成功');
                          getList();
                          setTimeout(() => {
                            setUpLoadState('default');
                          }, 1000);
                        } else {
                          setUpLoadState('error');
                        }
                      });
                    },
                  });
                }
                setUpLoadState('error');
              }
            });
          }}
        />
        <p>导入历史</p>
        {historyTable()}
        <FormActions
          buttons={[
            {
              type: 'default',
              title: '返回',
              onClick: async () => {
                history.goBack();
              },
            },
          ]}
        />
        <Modal
          title='上传源文件'
          onOk={() => {
            setUploadVisible(false);
          }}
          onCancel={() => setUploadVisible(false)}
          open={uploadVisible}
        >
          <Upload
            maxCount={10}
            customRequest={() => {}}
            // fileList={[...fileList]}
            itemRender={() => null}
            beforeUpload={(flie: RcFile) => {
              const { type, size } = flie;
              if (size > 50 * 1024 * 1024) {
                Toast('warn', `文件太大`);
                return Upload.LIST_IGNORE;
              }
              const isFormat =
                type ===
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
              if (!isFormat) {
                Toast('warn', `文件格式不正确`);
                return Upload.LIST_IGNORE;
              }
              return true;
            }}
            onChange={(file: any) => {
              const newArr = file.fileList.map((item: any, index: number) => {
                if (item.status === 'done' && item.originFileObj) {
                  if (item.response.code === 200) {
                    return { ...item.response.data, uid: index };
                  }
                }
                return item;
              });

              setFileList([...newArr]);
            }}
          >
            <Button icon={<UploadOutlined />}>上传源文件</Button>
          </Upload>
          {fileList.length ? (
            <div>
              <span>已上传文件</span>
              {fileList.map(item => (
                <div className='flex-j-b'>
                  <span>{item.name}</span>
                  <div>
                    <a href={item.url}>预览</a>
                    <Popconfirm
                      title='确认删除？'
                      onConfirm={() => {}}
                      onCancel={() => {}}
                      okText='是'
                      cancelText='否'
                    >
                      <span>删除</span>
                    </Popconfirm>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            ''
          )}
        </Modal>
      </div>
    </div>
  );
};
export default SupplierDashboardPage;
