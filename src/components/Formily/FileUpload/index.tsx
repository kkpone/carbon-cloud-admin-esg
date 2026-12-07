/**
 * 上传文件自定义组件
 */
import { connect, mapProps } from '@formily/react';
import { Button, Upload, UploadFile, UploadProps } from 'antd';
import { UploadChangeParam } from 'antd/es/upload/interface';
import { useState } from 'react';
import saveAs from 'file-saver';
import { AddFileDataExtends } from './type';
import { commonFileType } from '@/components/ImportFileModal/util';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';
import { IconFont } from '@/components/IconFont';

import './index.less';

type Props = {
  readPretty: boolean;
  disabled: boolean;
  value: AddFileDataExtends[];
  onChange: (value: AddFileDataExtends[]) => void;
  maxCount: number;
  maxFileSize: number;
  acceptTypeArr?: string[];
  fieldsName?: {
    url: string;
    name: string;
  };
  downloadCallback?: (file: UploadFile<any>) => void;
  haveAudit: boolean;
};

const FormilyFileUpload = ({
  value = [],
  disabled,
  acceptTypeArr,
  maxCount,
  maxFileSize,
  onChange,
  downloadCallback,
  readPretty,
  haveAudit,
}: Props) => {
  const acceptFileTypeArr = acceptTypeArr || commonFileType;
  const acceptFileTypeArrString = acceptFileTypeArr
    .map(file => {
      return `.${file}`;
    })
    .join(',');

  /** 提交按钮loading */
  const [btnLoading, setBtnLoading] = useState(false);

  /** 文件change事件 */
  const fileChange = (info: UploadChangeParam<UploadFile<any>>) => {
    if (info.file.status === 'done') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const backData = info.file.response.data;
      const nameArr = info.file.name.split('.');
      const data = {
        suffix: nameArr[nameArr.length - 1],
        name: info.file.name,
        url: backData.url,
        uid: info.file.uid,
      };
      // 先清空存放的文件
      const clearFileListBack = value.filter(
        clearFile => clearFile.uid !== data.uid,
      );
      onChange([...clearFileListBack, data]);
      setBtnLoading(false);
    } else if (info.file.status === 'uploading') {
      // @ts-ignore
      // setFileListBack(info.fileList);
      onChange(info.fileList);
    } else if (info.file.status === 'removed') {
      // 去掉删除的文件
      const removeFileListBack = value.filter(
        removeFile => removeFile.uid !== info.file.uid,
      );
      onChange(removeFileListBack);
    }
  };
  /** 上传文件的参数 */
  const fileProps: UploadProps = {
    disabled: disabled || readPretty,
    fileList: value,
    showUploadList: true,
    accept: acceptFileTypeArrString,
    name: 'file',
    onChange: fileChange,
    action: `${import.meta.env.REACT_APP_API_URL || ''}/system/file/uploadImg`,
    headers: {
      Authorization: getToken(),
    },
    onPreview: file => {
      if (downloadCallback) {
        downloadCallback(file);
      } else if (file.url && haveAudit) {
        Toast('success', '文件下载中');
        saveAs(file.url, file.name);
      }
    },
    beforeUpload: file => {
      const { name } = file;
      const typeFile = name.split('.');
      if (!acceptFileTypeArr.includes(typeFile[typeFile.length - 1])) {
        Toast('error', `只支持${acceptFileTypeArr.join(',')}格式文件上传`);
        return false;
      }
      if (file.size > maxFileSize * 1024 * 1024) {
        Toast('error', `文件太大，不能超过${maxFileSize}M`);
        return Upload.LIST_IGNORE;
      }
      setBtnLoading(true);
      return true;
    },
  };

  return (
    <div className='formilyFileUpload'>
      {disabled && value?.length === 0 ? (
        '暂无文件'
      ) : (
        <Upload {...fileProps}>
          {value.length < maxCount && !disabled && (
            <>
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
              <div className='fileDescribe'>
                支持{acceptFileTypeArr.join('、')}
                格式文件上传，最多{maxCount}个文件，每个不超过{maxFileSize}M
              </div>
            </>
          )}
        </Upload>
      )}
    </div>
  );
};

export default connect(
  FormilyFileUpload,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
