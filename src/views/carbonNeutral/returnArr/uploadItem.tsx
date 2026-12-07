import { UploadProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { ReactNode } from 'react';
import { getToken } from '@/utils/cookie';

export const upLoadObjBaseItemFn = (
  culIsShow: () => boolean,
): UploadProps & {
  children: ReactNode;
} => {
  return {
    disabled: culIsShow(),
    style: { width: '100%' },
    headers: {
      Authorization: getToken(),
    },
    accept: 'image/*',
    action: `${import.meta.env.REACT_APP_API_URL || ''}/system/file/uploadImg`,
    listType: 'picture-card',
    onPreview: () => {},
    children: (
      <div>
        <PlusOutlined style={{ color: '#cccccc' }} />
        <div
          style={{
            marginTop: 8,
            color: '#CCCCCC',
            fontSize: '12px',
          }}
        >
          仅支持jpg、png
        </div>
      </div>
    ),
  };
};
