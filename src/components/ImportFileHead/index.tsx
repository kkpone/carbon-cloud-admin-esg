/*
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-11-14 18:31:57
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2022-11-14 18:32:25
 * @FilePath: /new_carbon_cloud/src/components/ImportFileHead/index.tsx
 * @Description: 导入文件头部页面
 */
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileExcelOutlined,
} from '@ant-design/icons';
import { Upload } from 'antd';
import { RcFile } from 'antd/lib/upload';
import { UploadFile } from 'antd/lib/upload/interface';
import { useEffect, useState } from 'react';
import { Toast } from '@/utils/verifty';
import './index.less';
import { Button } from '../Button';

interface ImportFileHeadType {
  upLoadState: 'default' | 'success' | 'error';
  onDownTemplateLoadHandle: () => Promise<any>;
  onImportSuccessHandle: (fileList: any) => void; // 导入文件点击
  onUploadSuccess?: (fileList: any) => void; // 上传文件成功
  importTextOptions?: {
    downText: string;
    upLoadText: string;
  };
  fileOptions?: {
    maxSize: number;
  };
  fileType?: string;
}

const ImportFileHead = (props: ImportFileHeadType) => {
  const {
    upLoadState,
    onDownTemplateLoadHandle,
    onImportSuccessHandle,
    onUploadSuccess,
    importTextOptions = {
      downText: '1. 下载排放源模版，根据模版录入数据',
      upLoadText: '2. 上传文件，支持格式为：xls、xlsx，文件最大5M',
    },
    fileOptions = { maxSize: 5 * 1024 * 1024 },
    fileType,
  } = props;

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  useEffect(() => {
    if (upLoadState === 'success') {
      setFileList([]);
    }
  }, [upLoadState]);
  return (
    <div className='import-box'>
      <div className='top flex-j-b'>
        <div className='left flex-d-c flex-j-b flex-a-s'>
          <span>{importTextOptions?.downText}</span>
          <Button
            type='default'
            onClick={async () => onDownTemplateLoadHandle()}
          >
            下载模版
          </Button>
        </div>
        <div className='right flex-d-c flex-j-b'>
          {upLoadState === 'default' ? (
            <span>{importTextOptions?.upLoadText}</span>
          ) : (
            <div>
              {upLoadState === 'success' ? (
                <CheckCircleOutlined
                  style={{
                    color: '#09C199',
                    width: 16,
                    height: 16,
                  }}
                />
              ) : (
                <CloseCircleOutlined
                  style={{
                    color: '#ED5555',
                    width: 16,
                    height: 16,
                  }}
                />
              )}

              <span> 导入{upLoadState === 'success' ? '成功' : '失败'}</span>
            </div>
          )}
          <div className='flex-a-c upload-btn'>
            <Upload
              maxCount={1}
              fileList={fileList}
              // eslint-disable-next-line react/no-unstable-nested-components
              iconRender={() => (
                <FileExcelOutlined style={{ color: '#09C199' }} />
              )}
              showUploadList={{
                showRemoveIcon: false,
              }}
            />
            <Upload
              maxCount={1}
              showUploadList={false}
              customRequest={() => {}}
              beforeUpload={(flie: RcFile) => {
                const { type, size } = flie;
                // const maxSize =
                if (size > fileOptions.maxSize) {
                  Toast('warn', `文件太大`);
                  return Upload.LIST_IGNORE;
                }
                const isFormat =
                  type === fileType
                    ? fileType
                    : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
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
                onUploadSuccess?.(newArr);
                setFileList([...newArr]);
              }}
              // eslint-disable-next-line react/no-children-prop
              children={
                <Button type='default'>
                  {fileList.length ? '重新上传' : '上传文件'}
                </Button>
              }
            />
            <Button
              style={{ marginLeft: 20 }}
              type='primary'
              disabled={!fileList.length}
              onClick={async () => onImportSuccessHandle(fileList)}
            >
              导入
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportFileHead;
