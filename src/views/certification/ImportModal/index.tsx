import { useState } from 'react';
import { Button, Modal, Upload, UploadProps } from 'antd';
import { UploadChangeParam, UploadFile } from 'antd/lib/upload';
import { compact } from 'lodash-es';

import style from './index.module.less';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { CommonProps } from '@/components/TableUtil/types/common';
import { Partial } from '@/typings';
import { getToken } from '@/utils/cookie';

type FileList = {
  name?: string;
  url?: string;
};

type AuditModalProps<T> = {
  open: boolean;
  onCancel: () => void;
  onImport: (fileList: FileList[]) => Promise<void> | void;
  uploadProps?: Partial<UploadProps> & {
    desc?: string;
    onImport?: () => Promise<void>;
  };
  TableProps: CommonProps<T, any, any>;
};

const ImportModal = <T,>({
  open,
  onCancel,
  onImport,
  uploadProps = {},
  TableProps,
}: AuditModalProps<T>) => {
  const { desc = '发反反复复', ...uploadRest } = uploadProps;

  const [submitLoading, setSubmitLoading] = useState(false);

  const [fileList, setFileList] = useState<FileList[]>([]);

  const importFile = async () => {
    if (submitLoading) return;

    setSubmitLoading(true);
    try {
      await onImport(fileList);
      setFileList([]);
    } finally {
      setSubmitLoading(false);
    }
  };

  const onChange = (
    info: UploadChangeParam<
      UploadFile<{
        code: number;
        data: FileList;
        msg: string;
      }>
    >,
  ) => {
    const newArr = info?.fileList?.map(item => {
      const { name } = item;

      if (item.status === 'done' && item.originFileObj) {
        if (item.response?.code === 200) {
          const { url = '' } = item.response.data;
          return {
            name,
            url,
            uid: new Date().getTime(),
          };
        }
      }
      return item;
    });

    setFileList([...compact(newArr)]);
  };

  const showUpload = !(uploadRest?.maxCount === fileList?.length);

  return (
    <Modal
      open={open}
      title='上传文件'
      destroyOnClose
      okText='确定'
      okButtonProps={{
        loading: submitLoading,
        style: {
          display: 'none',
        },
      }}
      onCancel={onCancel}
      className={style.importModal}
      width={800}
    >
      <div className={style.importModalContent}>
        <div className={style.uploadWrap}>
          <div className={style.desc}>{desc}</div>

          <div className={style.upload}>
            <Upload
              action={`${
                import.meta.env.REACT_APP_API_URL || ''
              }/system/file/uploadImg_boss`}
              headers={{
                Authorization: getToken() || '',
              }}
              data={file => {
                return {
                  fileName: file.name,
                };
              }}
              {...uploadRest}
              onChange={onChange}
              fileList={fileList as UploadFile<any>[]}
            >
              {showUpload && <Button>上传文件</Button>}
            </Upload>
            <div className={style.import}>
              <Button disabled={!fileList?.length} onClick={importFile}>
                点击导入
              </Button>
            </div>
          </div>
        </div>

        <div className={style.history}>
          <h4>导入历史</h4>

          <CommonTable<T> rowKey='id' {...TableProps} />
        </div>
      </div>
    </Modal>
  );
};

export default ImportModal;
