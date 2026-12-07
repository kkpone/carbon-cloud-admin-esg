/*
 * @@description: 因子来源管理
 */

import { Button, Modal, Popconfirm, Table, Tabs, Upload } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { FormActions } from '@src/components/FormActions';
import useSyncCallback from '@src/utils/useSyncCallback';
import ImportFileHead from '@src/components/ImportFileHead';
import { RcFile } from 'antd/lib/upload';
import { UploadOutlined } from '@ant-design/icons';
import { useIndexColumn } from '../../utils/columns';
import { downloadFile } from '@/components/DownLoadFile';
import { Toast } from '@/utils/verifty';
import {
  apiExcelList,
  apiImportPreview,
  apiImportSource,
  apiMnumListALLByDictTypeBatch,
  apiPreviewDelete,
  apiPreviewList,
  apiPreviewListUpload,
} from '../../service';
import { SourceFileListType } from '../../utils/index-type';
import { getToken } from '@/utils/cookie';
import { hisotryColumns, pendingImportColumnsFn } from './columns';

const SupplierDashboardPage = () => {
  const history = useHistory();
  // const [page, setPage] = useState({
  //   pageNum: 1,
  //   pageSize: 10,
  //   total: 0,
  // });

  const [upLoadState, setUpLoadState] = useState<
    'default' | 'success' | 'error'
  >('default');
  const [tableList, setTableList] = useState<any>([]);
  const [pendingTableList, setPendingTableList] = useState<any>([]);
  const [thisKey, setThisKey] = useState<string>('');
  const [activeKey, setActiveKey] = useState<'pennding' | 'history' | string>(
    'pennding',
  );
  const [sourceList, setSourceList] = useState<SourceFileListType[]>([]);
  const [sourceListId, setSourceListId] = useState<number>(0);
  const [uploadVisible, setUploadVisible] = useState<boolean>(false);
  const [historyPage, setHistoryPage] = useState<{
    pageSize: number;
    pageNum: number;
    total: number;
  }>({
    pageSize: 10,
    pageNum: 1,
    total: 0,
  });

  const indexColumn = useIndexColumn<any>(
    (historyPage.pageNum - 1) * historyPage.pageSize,
  );
  const getSouceList = (id: number) => {
    apiPreviewList({ id, thisKey }).then(res => {
      setSourceList(res?.data.data.sourceFileList);
    });
  };
  const pendingImportColumns = pendingImportColumnsFn({
    getSouceList,
    setUploadVisible,
    setSourceListId,
  });
  const getHistoryList = async () => {
    const { pageSize, pageNum } = historyPage;
    const { data } = await apiExcelList({ pageSize, pageNum, type: 0 });

    setTableList(data.rows);
    setHistoryPage({
      ...historyPage,
      total: data?.total || 0,
    });
  };
  const asnycGetList = useSyncCallback(getHistoryList);
  useEffect(() => {
    const requestTimer = window.setInterval(() => {
      asnycGetList();
    }, 5000);
    return () => {
      window.clearInterval(requestTimer);
    };
  }, []);
  const historyTable = () => (
    <Table
      columns={[...indexColumn, ...hisotryColumns]}
      scroll={{ y: 'calc(100vh - 500px)' }}
      dataSource={tableList}
      onChange={params => {
        setHistoryPage({
          ...historyPage,
          pageSize: params?.pageSize || 1,
          pageNum: params?.current || 10,
        });
        asnycGetList();
      }}
      pagination={{
        total: historyPage.total,
        current: historyPage.pageNum,
        pageSize: historyPage.pageSize,
      }}
    />
  );
  const pendingImport = () => (
    <Table
      columns={[...indexColumn, ...pendingImportColumns]}
      scroll={{ y: 'calc(100vh - 500px)' }}
      dataSource={pendingTableList}
      // onChange={params => {
      // setPage({
      //   ...page,
      //   pageSize: params?.pageSize || 1,
      //   current: params?.current || 10,
      // });
      // asnycGetList();
      // }}
      // pagination={{
      //   total: page.total,
      //   current: page.pageNum,
      //   pageSize: page.pageSize,
      // }}
      pagination={false}
    />
  );
  useEffect(() => {
    getHistoryList();
  }, []);

  return (
    <div className='enterprise-carbon-account2'>
      <div className='importdis-box import-box'>
        <ImportFileHead
          upLoadState={upLoadState}
          onDownTemplateLoadHandle={() => {
            return apiMnumListALLByDictTypeBatch({
              dictTypes: 'factorSource_template',
            }).then(({ data }) => {
              downloadFile(
                '因子来源模版',
                data.data.factorSource_template[0].relatedValue || '',
              );
            });
          }}
          importTextOptions={{
            downText: '1、请下载因子来源模版，根据模版录入数据',
            upLoadText: '2、上传文件，支持格式为：xls、xlsx',
          }}
          onUploadSuccess={fileList => {
            // 上传文件成功
            const formData = new FormData();
            formData.append('file', fileList?.[0]?.originFileObj);
            apiImportPreview(formData).then(({ data }) => {
              setPendingTableList(data.data.result);
              setThisKey(data.data.thisKey);
              setActiveKey('pennding');
            });
          }}
          onImportSuccessHandle={fileList => {
            const formData = new FormData();
            formData.append('file', fileList[0].originFileObj);
            formData.append('thisKey	', thisKey);
            apiImportSource(formData).then(res => {
              if (res.data.code === 200) {
                Toast('success', '导入成功');
                setUpLoadState('success');
                setActiveKey('history');
                setTimeout(() => {
                  setUpLoadState('default');
                }, 1000);
              } else {
                setUpLoadState('error');
              }
            });
          }}
        />

        <Tabs
          activeKey={activeKey}
          onChange={(val: string) => {
            setActiveKey(val);
          }}
          items={[
            {
              label: `待导入数据`,
              key: 'pennding',
              children: pendingImport(),
            },
            {
              label: `导入历史`,
              key: 'history',
              children: historyTable(),
            },
          ]}
        />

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
            const itemObj = pendingTableList.find(
              (item: any) => item.id === sourceListId,
            );
            itemObj.sourceFileList = [...sourceList];
            setPendingTableList([...pendingTableList]);

            setUploadVisible(false);
          }}
          onCancel={() => {
            const itemObj = pendingTableList.find(
              (item: any) => item.id === sourceListId,
            );
            itemObj.sourceFileList = [...sourceList];
            setPendingTableList([...pendingTableList]);

            setUploadVisible(false);
          }}
          open={uploadVisible}
        >
          <Upload
            maxCount={10}
            // fileList={[...fileList]}
            action={`${
              import.meta.env.REACT_APP_API_URL || ''
            }/system/file/uploadImg`}
            itemRender={() => null}
            headers={{
              Authorization: getToken(),
            }}
            beforeUpload={(flie: RcFile) => {
              const { type, size } = flie;
              if (size > 50 * 1024 * 1024) {
                Toast('warn', `文件太大`);
                return Upload.LIST_IGNORE;
              }

              const isFormat =
                type ===
                  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                'application/pdf' ||
                'image/png' ||
                'image/jpg' ||
                'image/jpe' ||
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                'application/zip' ||
                'application/rar';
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
              const curUploadFile = newArr[newArr.length - 1];
              if (curUploadFile?.url) {
                apiPreviewListUpload({
                  id: sourceListId,
                  thisKey,
                  sourceUrl: curUploadFile?.url,
                  sourceName: curUploadFile?.name,
                }).then(({ data }) => {
                  if (data.code === 200) {
                    getSouceList(sourceListId);
                  }
                });
              }
            }}
          >
            <Button icon={<UploadOutlined />}>上传源文件</Button>
            <p style={{ padding: '20px 0 10px 0' }}>
              源文件仅支持PDF、JPG、JPE、PNG、WORD、ZIP、RAR、xls、xlsx格式，最大50M
            </p>
          </Upload>
          {sourceList.length ? (
            <div>
              <p>已上传文件</p>
              {sourceList.map(item => (
                <div className='flex-j-b' style={{ marginTop: 5 }}>
                  <span>{item.name}</span>
                  <div>
                    <a style={{ cursor: 'pointer' }} href={item.url}>
                      预览
                    </a>
                    <Popconfirm
                      title='确认删除？'
                      onConfirm={() => {
                        apiPreviewDelete({
                          id: sourceListId,
                          thisKey,
                          sourceFileId: item.id,
                        }).then(res => {
                          if (res.data.code === 200) {
                            getSouceList(sourceListId);
                            Toast('success', '删除成功');
                          }
                        });
                      }}
                      onCancel={() => {}}
                      okText='是'
                      cancelText='否'
                    >
                      <span style={{ cursor: 'pointer', paddingLeft: 10 }}>
                        删除
                      </span>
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
