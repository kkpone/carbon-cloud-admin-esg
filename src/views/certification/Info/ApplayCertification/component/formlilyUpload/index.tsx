import { CloudUploadOutlined } from '@ant-design/icons';
import { Field } from '@formily/core';
import { useField } from '@formily/react';
import { Button, Upload, UploadProps } from 'antd';
import { UploadChangeParam, UploadFile } from 'antd/es/upload';
import { FC } from 'react';

import style from './index.module.less';
import { Toast } from '@/utils/verifty';

interface FormlilyUploadProps extends UploadProps {
  maxSize: number;
}
export interface FileUpload {
  name?: string;
  url?: string;
}

const FormlilyUpload: FC<FormlilyUploadProps> = ({
  maxSize,
  maxCount = 1,
  ...rest
}) => {
  const field = useField<Field>();

  const onChange = (
    info: UploadChangeParam<
      UploadFile<{
        code: number;
        data: FileUpload;
        msg: string;
      }>
    >,
  ) => {
    const newArr = info?.fileList?.map(item => {
      const { name } = item;
      if (item.status === 'done' && item.originFileObj) {
        if (item.response?.code === 200) {
          const url = item.response.data;
          return {
            name,
            url,
          };
        }
      }
      return {
        ...item,
      };
    });

    field.setValue([...newArr]);
  };

  const showUploadList = {
    downloadIcon: <>下载</>,
  };

  const showUpload = !(maxCount === field?.value?.length || field.readPretty);

  return (
    <div className={style.formlilyUpload}>
      <div className={style.uploadWrap}>
        <Upload
          {...rest}
          multiple
          name='file'
          action={`${process.env.REACT_APP_API_URL || ''}/file/file/uploadImg`}
          fileList={field.value || []}
          {...field.componentProps}
          beforeUpload={uploadFile => {
            if (uploadFile.size > maxSize * 1024 * 1024) {
              Toast('error', `文件大小不能超过${maxSize}M`);
              return Upload.LIST_IGNORE;
            }
            return true;
          }}
          showUploadList={showUploadList}
          onChange={onChange}
        >
          {showUpload && (
            <Button className={style.uploadBtn} icon={<CloudUploadOutlined />}>
              上传文件
            </Button>
          )}
        </Upload>
      </div>
      {!field.readPretty && (
        <span className={style.des}>
          支持PDF、JPG、JPEG、PNG、Word、Excel、zip、rar格式文件上传，最多10个文件，每个不超过10M。
        </span>
      )}
    </div>
  );
};

export default FormlilyUpload;
