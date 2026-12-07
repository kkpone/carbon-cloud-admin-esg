import { FileDoneOutlined } from '@ant-design/icons';
import {
  ActionType,
  ProColumns,
  ProTable,
  ProTableProps,
} from '@ant-design/pro-components';
import { baseURL } from '@api/request';
import { Button, Col, Row, Typography, Upload, UploadProps } from 'antd';
import { UploadChangeParam, UploadFile } from 'antd/lib/upload';
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import { toggleRefreshStatus } from '@/store/module/lifeCycleDatabase/refreshLeftMenu';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';

import { UPLOAD_FILES_URL } from './const';
import style from './index.module.less';

const { Text } = Typography;

export type FileType = {
  name: string;
  uid: string;
  url: string;
  suffix: string;
};

interface ImportFileProps<T, ParamsType> {
  /** 模版提示文案 */
  templateTipsText: string;
  /** 上传文件的最大值 */
  maxSize: number;
  /** 表头信息 */
  columns: ProColumns<T>[];
  /** 表格列表需要的额外参数 */
  extraParams: ParamsType;
  /** 表格属性 */
  proTableProps: ProTableProps<T, ParamsType>;
  /** 下载模版的方法 */
  onDownloadTemplate: () => void;
  /** 导入文件的方法 */
  onImportFile: (
    fileListParams: FileType,
    successCallBack: () => void,
    failCallBack: () => void,
  ) => void;
  /** 文件格式 */
  acceptValue?: string;
  /** 文件类型 */
  fileTypeValue?: string[];
  /** 文件类型展示文案 */
  fileTypeText?: string;
}

const ImportFile = <T extends object = any, ParamsType extends object = any>({
  acceptValue,
  fileTypeValue,
  fileTypeText,
  templateTipsText,
  maxSize,
  columns,
  extraParams,
  proTableProps,
  onDownloadTemplate,
  onImportFile,
}: ImportFileProps<T, ParamsType>) => {
  const tableRef = useRef<ActionType>();
  const dispatch = useDispatch();

  /** 上传的文件列表 */
  const [fileParams, setFileParams] = useState<FileType>();

  /** 上传文件的loading */
  const [uploadBtnLoading, setUploadBtnLoading] = useState(false);

  /** 导入文件的loading */
  const [importBtnLoading, setImportBtnLoading] = useState(false);

  /** 文件上传 */
  const changeFileFn = (info: UploadChangeParam<UploadFile<any>>) => {
    if (info.file.status === 'done') {
      const { url } = info.file.response.data;
      const suffixArr = info.file.name.split('.');
      const data = {
        suffix: suffixArr[suffixArr.length - 1],
        url,
        uid: info.file.uid,
        name: info.file.name,
      };
      setFileParams(data);
      setUploadBtnLoading(false);
    }
  };

  /** 上传文件的参数 */
  const fileProps: UploadProps = {
    showUploadList: false,
    accept: acceptValue || '.xls, .xlsx, .XLS, .XLSX',
    name: 'file',
    onChange: changeFileFn,
    action: `${baseURL}${UPLOAD_FILES_URL}`,
    headers: {
      Authorization: `${getToken()}`,
    },
    beforeUpload: file => {
      const { name } = file;
      const typeFile = name.split('.');
      const fileType = fileTypeValue || ['xls', 'xlsx', 'XLS', 'XLSX'];
      if (!fileType.includes(typeFile[typeFile.length - 1])) {
        Toast('error', `只支持${fileType.join(',')}格式文件上传`);
        return false;
      }
      if (file.size > maxSize * 1024 * 1024) {
        Toast('error', `文件不可超过${maxSize}M，导入历史列表不记录`);
        return Upload.LIST_IGNORE;
      }
      setUploadBtnLoading(true);
      return true;
    },
  };

  return (
    <div className={style.importFilewrapper}>
      <div className={style.header}>
        <Row gutter={[12, 0]}>
          <Col span={12}>
            <div className={style.section}>
              <p className={style.fileTips}>1、{templateTipsText}</p>
              <Button
                onClick={async () => {
                  onDownloadTemplate();
                }}
              >
                下载模板
              </Button>
            </div>
          </Col>

          <Col span={12}>
            <div className={style.section}>
              <p className={style.fileTips}>
                2、上传文件，支持格式为：{fileTypeText || 'xls、xlsx'}，文件最大
                {maxSize}M
              </p>
              {fileParams ? (
                <div className={style.fileListBack}>
                  <div className={style.fileListBackFile}>
                    <FileDoneOutlined />
                    <Text
                      className={style.fileName}
                      ellipsis={{ tooltip: false }}
                    >
                      {fileParams.name}
                    </Text>
                  </div>
                  <div className={style.uploadWrapper}>
                    <Upload className={style.upload} {...fileProps}>
                      <Button loading={uploadBtnLoading}>重新上传</Button>
                    </Upload>
                    <Button
                      loading={importBtnLoading}
                      onClick={async () => {
                        setImportBtnLoading(true);
                        onImportFile(
                          fileParams,
                          () => {
                            setImportBtnLoading(false);
                            setFileParams(undefined);
                            tableRef.current?.reload();
                          },
                          () => {
                            setImportBtnLoading(false);
                          },
                        );
                      }}
                      type='primary'
                    >
                      导入
                    </Button>
                  </div>
                </div>
              ) : (
                <Upload {...fileProps}>
                  <Button loading={uploadBtnLoading}>上传文件</Button>
                </Upload>
              )}
            </div>
          </Col>
        </Row>
      </div>
      <div className={style.tableWrapper}>
        <div className={style.tabelHeader}>
          <h4 className={style.tableTitle}>导入历史</h4>
          <Button
            type='primary'
            onClick={() => {
              dispatch(toggleRefreshStatus());
              tableRef.current?.reload();
            }}
          >
            刷新
          </Button>
        </div>
        <ProTable
          {...proTableProps}
          columns={columns}
          actionRef={tableRef}
          pagination={{
            defaultPageSize: 10,
            showTotal: undefined,
            showSizeChanger: true,
          }}
          search={false}
          params={{
            ...extraParams,
          }}
          columnsState={{
            persistenceKey: 'ImportFile',
            persistenceType: 'localStorage',
          }}
          toolBarRender={false}
        />
      </div>
    </div>
  );
};
export default ImportFile;
