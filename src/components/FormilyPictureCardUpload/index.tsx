import { PlusOutlined } from '@ant-design/icons';
import { Field } from '@formily/core';
import { connect, mapProps, mapReadPretty, useField } from '@formily/react';
import { Upload } from 'antd';
import { UploadProps } from 'antd/lib/upload';
import { cloneDeep, isArray } from 'lodash-es';
import { useEffect, useState } from 'react';

import { getToken } from '@/utils/cookie';

import style from './index.module.less';
import { FormilyUploadFiles } from './type';
import { Toast } from '@/utils/verifty';
import { WEBSITE_UPLOAD_FILES_URL } from './const';

const FormilyPictureCardUpload = ({
  value,
  tips,
  fileType,
  maxCount,
  maxSize,
  onChange,
}: {
  /** 文件 */
  value?: FormilyUploadFiles[];
  /** 提示文案 */
  tips?: string;
  /** 支持上传的文件类型 */
  fileType: string;
  /** 允许上传的文件最大数量 */
  maxCount: number;
  /** 允许上传的文件的最大值 */
  maxSize: number;
  /** 文件变化的时候触发 */
  onChange: (value?: FormilyUploadFiles[]) => void;
}) => {
  const field = useField<Field>();

  const isReadPretty = field.readPretty;

  /** 文件列表 */
  const [fileListBack, setFileListBack] = useState<any[]>([]);

  useEffect(() => {
    // 设置文件
    if (value && value.length > 0 && isArray(value)) {
      const arr = value.map(item => {
        const { uid, name, url } = item;
        return {
          uid,
          name,
          url,
        };
      });
      setFileListBack([...arr]);
    } else {
      setFileListBack([]);
    }
  }, [value]);

  /** 文件上传的方法 */
  const onImgChange: UploadProps['onChange'] = ({ fileList }) => {
    const newArr = fileList.map(item => {
      const { response, name, uid } = item;
      if (response) {
        return {
          url: response.data.url,
          name,
          uid,
        };
      }
      return {
        ...item,
      };
    });
    setFileListBack([...newArr]);
    if (typeof onChange === 'function') {
      onChange([...newArr] as FormilyUploadFiles[]);
    }
  };

  /** 删除文件 */
  const onRemove: UploadProps['onRemove'] = file => {
    const oldFile = cloneDeep(fileListBack).filter(res => res.uid !== file.uid);
    setFileListBack(oldFile);
    if (typeof onChange === 'function') {
      onChange(oldFile);
    }
  };

  /** 上传文件的参数 */
  const fileProps: UploadProps = {
    listType: 'picture-card',
    showUploadList: true,
    disabled: isReadPretty,
    accept: fileType,
    name: 'file',
    maxCount,
    action: `${import.meta.env.REACT_APP_API_URL}${WEBSITE_UPLOAD_FILES_URL}`,
    headers: {
      Authorization: getToken(),
    },
    onChange: onImgChange,
    onRemove,
    beforeUpload: file => {
      const typeFile = file.name.split('.');

      if (!fileType.includes(typeFile[typeFile.length - 1])) {
        Toast('error', `请上传${fileType}格式的图片`);
        return false;
      }

      if (file.size > maxSize * 1024 * 1024) {
        Toast('error', `最大支持${maxSize}M的图片`);
        return Upload.LIST_IGNORE;
      }

      if (maxCount !== 1 && fileListBack.length >= maxCount) {
        Toast('error', `图片最多上传${maxCount}个`);
        return false;
      }
      return true;
    },
  };
  return (
    <div className={style.formilyPictureCardUploadWrapper}>
      {!isReadPretty && (
        <div className={style.tips}>
          {tips || (
            <div>
              <p>图片格式：JPG、JPEG、PNG、GIF；</p>
              <p>图片大小：最大5M</p>
              <p>图片尺寸：200*112</p>{' '}
            </div>
          )}
        </div>
      )}
      {/* 查看状态，并且无图片 */}
      {isReadPretty && fileListBack.length === 0 && (
        <div className={style.uploadEmptyIcon} />
      )}
      {/* 查看状态，并且有图片 */}
      <Upload {...fileProps} fileList={fileListBack}>
        {!isReadPretty && <PlusOutlined className={style.uploadIcon} />}
      </Upload>
    </div>
  );
};

export default connect(
  FormilyPictureCardUpload,
  mapProps(),
  mapReadPretty(FormilyPictureCardUpload),
);
