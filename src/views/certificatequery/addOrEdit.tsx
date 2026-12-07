import { useState, useEffect } from 'react';
import ComStomFrom from '@views/carbonNeutral/component/From';
import { Form, Upload } from 'antd';
import { useHistory } from 'react-router-dom';
import { PlusOutlined } from '@ant-design/icons';
import { RcFile, UploadFile } from 'antd/lib/upload/interface';
import { getToken } from '@/utils/cookie';
import { DetailImgs } from '../carbonNeutral/service';
import { Toast } from '@/utils/verifty';
import { FormActions } from '@/components/FormActions';
import {
  certificateManageAdd,
  certificateManageEdit,
  certificateManageId,
} from '../emission/service';

export default function Certificatequery() {
  const [form] = Form.useForm();
  const history = useHistory();
  const [imgPath, getIimgPath] = useState<DetailImgs[]>([]); // 商品缩率图
  const [editId, getEditId] = useState('');
  const culIsShow = () => {
    return ['detail'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  const culGetDetail = () => {
    return ['detail', 'edit'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  const certificateManageIdFn = async () => {
    const id = new URLSearchParams(history.location.search).get('id') || '';
    await certificateManageId(id).then(({ data }) => {
      if (data.code === 200) {
        form.setFieldsValue({
          ...data.data,
        });
        getEditId(data.data.id);
        if (data.data.certificatePath) {
          getIimgPath([
            {
              uid: '0',
              url: data.data.certificatePath,
              name: '',
            },
          ]);
        }
      }
    });
  };
  useEffect(() => {
    if (culGetDetail()) {
      // 获取证书详情
      certificateManageIdFn();
    }
  }, []);
  return (
    <div>
      <ComStomFrom
        form={form}
        style={{ width: '50%' }}
        // layout='horizontal'
        listArr={[
          {
            label: '证书主体',
            name: 'certificateName',
            className: 'a1',
            rules: [
              { required: true, message: '证书主体不能为空' },
              {
                // eslint-disable-next-line no-useless-escape
                pattern: /^[\u4e00-\u9fa5A-Za-z0-9-\-]+$/,
                message: '只能输入字母、数字和横杠',
              },
            ],
            baseType: 'Input',
            baseItem: {
              placeholder: '请选择',
              style: { width: '100%' },
              maxLength: 50,
              disabled: culIsShow(),
            },
          },
          {
            label: '证书编号',
            name: 'certificateNum',
            className: 'a1',
            rules: [
              { required: true, message: '证书编号不能为空' },
              {
                // eslint-disable-next-line no-useless-escape
                pattern: /^[\u4e00-\u9fa5A-Za-z0-9-\-]+$/,
                message: '只能输入字母、数字和横杠',
              },
            ],
            baseType: 'Input',
            baseItem: {
              style: { width: '100%' },
              placeholder: '请输入',
              maxLength: 50,
              disabled: culIsShow(),
            },
          },
          {
            label: '所属组织',
            name: 'companyName',
            className: 'a1',
            baseType: 'Input',
            baseItem: {
              style: { width: '100%' },
              placeholder: '请输入',
              disabled: culIsShow(),
              maxLength: 50,
            },
          },
          {
            label: '组织编码',
            name: 'companyNum',
            className: 'a1',
            baseType: 'Input',
            baseItem: {
              placeholder: '请输入',
              maxLength: 50,
              disabled: culIsShow(),
            },
          },
          {
            label: '证书类型',
            name: 'certificateType',
            className: 'a1',
            baseType: 'Select',
            baseItem: {
              placeholder: '请选择',
              style: { width: '100%' },
              disabled: culIsShow(),

              options: [
                {
                  label: '碳中和证书',
                  value: 1,
                },
              ],
            },
          },
          {
            label: '证书状态',
            name: 'status',
            className: 'a1',
            baseType: 'Select',
            baseItem: {
              placeholder: '请选择',
              style: { width: '100%' },
              disabled: culIsShow(),

              options: [
                {
                  label: '正常',
                  value: 1,
                },
                {
                  label: '冻结',
                  value: 2,
                },
              ],
            },
          },
          {
            label: '上传证书',
            baseType: 'Upload',
            name: 'certificatePath',
            className: 'TextAreaA3',
            rules: !culIsShow()
              ? [{ required: true, message: '证书不能为空' }]
              : [],
            baseItem: {
              disabled: culIsShow(),
              style: { width: '100%' },
              headers: {
                Authorization: getToken(),
              },
              accept: 'image/*',
              action: `${
                import.meta.env.REACT_APP_API_URL || ''
              }/system/file/uploadImg`,
              listType: 'picture-card',
              onPreview: async (file: UploadFile) => {
                let src = file.url as string;
                if (!src) {
                  src = await new Promise(resolve => {
                    const reader = new FileReader();
                    reader.readAsDataURL(file.originFileObj as RcFile);
                    reader.onload = () => resolve(reader.result as string);
                  });
                }
                const image = new Image();
                image.src = src;
                const imgWindow = window.open(src);
                imgWindow?.document.write(image.outerHTML);
              },
              beforeUpload: file => {
                if (file.size > 50 * 1024 * 1024) {
                  Toast('error', `文件太大`);
                  return Upload.LIST_IGNORE;
                }

                return true;
              },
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
              maxCount: 1,
              fileList: [...imgPath],

              onChange: ({ fileList: newFileList }) => {
                const newArr = newFileList.map((item, index) => {
                  if (item.status === 'done' && item.originFileObj) {
                    if (item.response.code === 200) {
                      return { ...item.response.data, uid: index };
                    }
                  }
                  return item;
                });
                getIimgPath([...newArr]);
              },
            },
          },
        ]}
      />
      <FormActions
        buttons={
          culIsShow()
            ? [
                {
                  title: '取消',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
            : [
                {
                  type: 'primary',
                  title: '提交',
                  onClick: async () => {
                    form.validateFields().then(async value => {
                      if (!culGetDetail()) {
                        await certificateManageAdd({
                          ...value,
                          certificatePath: imgPath[0].url,
                        }).then(({ data }) => {
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                      if (culGetDetail()) {
                        await certificateManageEdit({
                          ...value,
                          certificatePath: imgPath[0].url,
                          id: editId,
                        }).then(({ data }) => {
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                    });
                  },
                },
                {
                  title: '取消',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
        }
      />
    </div>
  );
}
