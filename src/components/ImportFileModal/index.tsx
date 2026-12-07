/*
 * @Author: zhangmingyao 791813037@qq.com
 * @LastEditors: zhangmingyao 791813037@qq.com
 * @LastEditTime: 2023-05-23 14:35:29
 * @Date: 2023-05-09 16:48:20
 * @@description: 弹框显示导入文件页面
 */
import CommonTable from '@src/components/TableUtil/page/CommonTable';
import { TableRef } from '@src/components/TableUtil/types/common';
import { getToken } from '@src/utils/cookie';
import { Button, Col, Modal, Row, Upload, UploadProps } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { UploadChangeParam } from 'antd/lib/upload';
import { UploadFile } from 'antd/lib/upload/interface';
import { AxiosResponse } from 'axios';
import classNames from 'classnames';
import saveAs from 'file-saver';
import { memo, useRef, useState } from 'react';
import TextWidthOverflow from '@/views/components/byWidth';
import { importFileModalTableCol } from './colums';
import style from './index.module.less';
import { ImportFileModelProps } from './type';

import { Toast } from '@/utils/verifty';
import { AddFileData } from '@/views/emission/ProjectFactor/type';
import { IconFont } from '../IconFont';
import { filterIcon } from './util';

interface TableItem {
  name: string;
  // 正确数据源地址
  url: string;
  // 异常数据源地址
  urlError: string;
}

/** 导入记录表格数据 - 接口返回 */
interface ImportTableData<TableItemData> {
  rows: TableItemData[];
  total: number;
}

const ImportFileModal = memo(
  <TableList extends TableItem, TableSearch>({
    visible,
    title,
    downLoadTemplateUrl,
    acceptFileType,
    searchParamsData,
    getFileListRequest,
    importFileRequestBack,
    onCancelBack,
    onOkImport,
  }: ImportFileModelProps<TableList, TableSearch>) => {
    const childRef = useRef<TableRef>();

    /** 上传文件的类型限制 */
    const accept = acceptFileType || '.xls, .xlsx, .XLS, .XLSX';

    /** 上传的文件列表 */
    const [fileListBack, setFileListBack] = useState<AddFileData>();

    /** 上传文件的loading */
    const [btnLoading, setBtnLoading] = useState<boolean>(false);

    /** 导入按钮loading */
    const [importBtnLoading, setImportBtnLoading] = useState<boolean>(false);

    const downloadFile = (url: string, name?: string) => {
      Toast('success', '开始下载...');
      saveAs(url, name);
    };

    /** 文件change事件 */
    const fileChange = (info: UploadChangeParam<UploadFile<any>>) => {
      if (info.file.status === 'done') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const url = info.file.response.data;
        const nameArr = info.file.name.split('.');
        const data = {
          suffix: nameArr[nameArr.length - 1],
          name: info.file.name,
          url,
          uid: info.file.uid,
        };
        setFileListBack(data);
        setBtnLoading(false);
      }
    };

    /** 上传文件的参数 */
    const fileProps: UploadProps = {
      showUploadList: false,
      accept,
      name: 'file',
      onChange: fileChange,
      action: `${
        import.meta.env.REACT_APP_API_URL || ''
      }/system/file/uploadImg`,
      headers: {
        Authorization: getToken(),
      },
      beforeUpload: file => {
        const { name } = file;
        const typeFile = name.split('.');
        const fileType = ['xls', 'xlsx', 'XLS', 'XLSX'];
        if (!fileType.includes(typeFile[typeFile.length - 1])) {
          Toast('error', `只支持${fileType.join(',')}格式文件上传`);
          return false;
        }
        if (file.size > 5 * 1024 * 1024) {
          Toast('error', `文件太大`);
          return Upload.LIST_IGNORE;
        }
        setBtnLoading(true);
        return true;
      },
    };

    /**
     * @description: 导入文件
     */
    const importFile = async () => {
      if (fileListBack) {
        try {
          setImportBtnLoading(true);
          // 调用导入后的回调方法
          const back = await importFileRequestBack(
            fileListBack.url.url,
            fileListBack.url.name,
          );
          if (back.code === 200) {
            setImportBtnLoading(false);
            setFileListBack(undefined);
            // 刷新当前表格
            childRef.current?.reset();
            // 成功回调
            if (onOkImport) {
              onOkImport(back.data);
            }
          }
        } catch (error) {
          setImportBtnLoading(false);
        }
      }
    };

    /** 表头 */
    const columns: ColumnsType<TableList> = [
      ...importFileModalTableCol<TableList>(),
      {
        title: '操作',
        fixed: 'right',
        width: 160,
        dataIndex: 'set',
        render: (val: string, item: TableList) => (
          <div>
            <span
              onClick={() => {
                if (item.url) {
                  downloadFile(item.url, item.name);
                }
              }}
              className={`${style.primaryColorFont} m-r-10`}
            >
              源文件
            </span>
            <span
              onClick={() => {
                if (item.urlError) {
                  downloadFile(item.urlError, item.name);
                }
              }}
              className={`${style.primaryColorFont}`}
            >
              异常数据
            </span>
          </div>
        ),
      },
    ];

    /**  格式化接口返回的地址  */
    const returnFetchApi = (
      back: AxiosResponse<AxiosResponse<ImportTableData<TableList>>>,
    ) => ({
      data: back.data.data.rows,
      count: back.data.data.total,
    });

    return (
      <Modal
        title={title}
        width={1300}
        centered
        maskClosable={false}
        open={visible}
        footer={null}
        bodyStyle={{
          paddingBottom: 0,
          paddingTop: 0,
        }}
        onCancel={() => onCancelBack()}
      >
        <div className={style.carbonFootprintImportFile}>
          <div className={classNames(style.header)} style={{ marginTop: 16 }}>
            <Row>
              <Col style={{ paddingRight: 10 }} span={12}>
                <div className={classNames(style.headerMain)}>
                  <div className={style.secondLevelTitle}>
                    1. 下载模板，根据模板导入数据
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <Button
                      onClick={async () => {
                        if (downLoadTemplateUrl) {
                          downloadFile(downLoadTemplateUrl, `输出模版`);
                        }
                      }}
                    >
                      下载模板
                    </Button>
                  </div>
                </div>
              </Col>
              <Col style={{ paddingLeft: 10 }} span={12}>
                <div className={classNames(style.headerMain)}>
                  <div className={style.secondLevelTitle}>
                    2. 上传文件，支持格式为：xls、xlsx，文件最大5M
                  </div>
                  <div style={{ marginTop: 10 }}>
                    {fileListBack ? (
                      <div className={style.fileListBack}>
                        <div className={style.fileListBackFile}>
                          <IconFont
                            style={{
                              fontSize: '20px',
                              color: 'rgb(15,193,153)',
                            }}
                            type={filterIcon(fileListBack.suffix)}
                          />
                          <span style={{ marginLeft: 10 }}>
                            <TextWidthOverflow
                              value={fileListBack.name}
                              width={180}
                            />
                          </span>
                        </div>
                        <div className='m-l-20'>
                          <Upload {...fileProps}>
                            <Button
                              loading={btnLoading}
                              icon={
                                <IconFont
                                  type='icon-icon-shangzhuan-3'
                                  style={{ fontSize: '16px' }}
                                />
                              }
                            >
                              重新上传
                            </Button>
                          </Upload>
                          <Button
                            loading={importBtnLoading}
                            onClick={importFile}
                            type='primary'
                            style={{ marginLeft: 16 }}
                          >
                            导入
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Upload {...fileProps}>
                        <Button
                          loading={btnLoading}
                          icon={
                            <IconFont
                              type='icon-icon-shangzhuan-3'
                              style={{ fontSize: '16px' }}
                            />
                          }
                        >
                          上传文件
                        </Button>
                      </Upload>
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
          <div
            style={{ fontWeight: 400, marginTop: 20 }}
            className={classNames(style.productTitle)}
          >
            导入历史
          </div>
          <div className='m-t-10'>
            <CommonTable<TableList, any>
              bordered={false}
              searchParams={searchParamsData}
              cRef={childRef}
              pageSize={10}
              fetchApi={params =>
                getFileListRequest({
                  ...searchParamsData,
                  pageSize: params.size,
                  pageNum: params.page,
                })
              }
              scroll={{ x: 1000, y: 500 }}
              returnFetchApi={returnFetchApi}
              columns={columns}
              rowKey='id'
            />
          </div>
        </div>
      </Modal>
    );
  },
);

export default ImportFileModal as <TableList, TableSearch>(
  props: ImportFileModelProps<TableList, TableSearch>,
) => JSX.Element;
