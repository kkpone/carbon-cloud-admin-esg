/**
 * 上传图片支持预览
 */
import { connect, mapProps } from '@formily/react';
import { Modal, Upload } from 'antd';
import ImgCrop from 'antd-img-crop';
import {
  UploadChangeParam,
  UploadFile,
  UploadProps,
} from 'antd/es/upload/interface';
import { useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { AddFileDataExtends } from '../FileUpload/type';
import { Toast } from '@/utils/verifty';
import { getToken } from '@/utils/cookie';

import './index.less';

type Props = {
  readPretty: boolean;
  disabled: boolean;
  value: AddFileDataExtends[];
  onChange: (value: AddFileDataExtends[]) => void;
  maxCount: number;
  maxFileSize: number;
  acceptTypeArr?: string[];
};

const FormilyImageUpload = ({
  value = [],
  disabled,
  acceptTypeArr,
  maxCount,
  maxFileSize,
  onChange,
  readPretty,
}: Props) => {
  const setDisabled = readPretty || disabled;
  const acceptFileTypeArr = acceptTypeArr || ['jpg', 'jpeg', 'png'];
  const acceptFileTypeArrString = acceptFileTypeArr
    .map(file => {
      return `.${file}`;
    })
    .join(',');

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  /** 文件change事件 */
  const imgChange = (info: UploadChangeParam<UploadFile<any>>) => {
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
    disabled: setDisabled,
    fileList: value,
    showUploadList: true,
    accept: acceptFileTypeArrString,
    name: 'file',
    listType: 'picture-card',
    onChange: imgChange,
    action: `${import.meta.env.REACT_APP_API_URL || ''}/system/file/uploadImg`,
    headers: {
      Authorization: getToken(),
    },
    onPreview: file => {
      if (file?.url) {
        setPreviewOpen(true);
        setPreviewImage(file?.url);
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
      return true;
    },
  };

  const handleCancel = () => setPreviewOpen(false);
  return (
    <div className='formilyImgUpload'>
      <ImgCrop rotationSlider>
        <Upload {...fileProps}>
          {value.length < maxCount && (
            <div className='uploadMain'>
              <div className='uploadIcon'>
                <PlusOutlined />
              </div>
              <div className='uploadText'>点击上传图片</div>
            </div>
          )}
        </Upload>
      </ImgCrop>
      <div className='fileDescribe'>
        {acceptTypeArr && `支持${acceptTypeArr?.join('、')}格式文件上传`}
        {maxCount && `，最多${maxCount}个图片`}
        {maxFileSize && `，图片不能超过${maxFileSize}M`}
      </div>
      <Modal
        open={previewOpen}
        title='预览图片'
        footer={null}
        onCancel={handleCancel}
      >
        <img alt='example' style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </div>
  );
};

export default connect(
  FormilyImageUpload,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
