import { FormInstance, Upload } from 'antd';
import { Toast } from '@/utils/verifty';
import { ListArrType } from '../component/From';
import { DetailImgs } from '../service';
import { upLoadObjBaseItemFn } from './uploadItem';

export function returnWriteoffArr(
  culIsShow: () => boolean,
  imgPath: DetailImgs[],
  getIimgPath: React.Dispatch<React.SetStateAction<DetailImgs[]>>,
  form: FormInstance,
  menuList: { label: string; value: string }[],
  relevanceFactor: () => void,
): ListArrType[] {
  return [
    {
      label: '凭证名称',
      name: 'proofName',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '凭证名称不能为空' }]
        : [],
      baseType: 'Input',
      baseItem: {
        disabled: culIsShow(),
        maxLength: 50,
        style: { width: '400px' },
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '凭证单号',
      name: 'proofCode',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '凭证单号不能为空' }]
        : [],
      baseType: 'Input',
      baseItem: {
        disabled: culIsShow(),
        maxLength: 50,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '注销类型',
      name: 'type',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '注销类型不能为空' }]
        : [],
      baseType: 'Select',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        style: { width: 400 },
        options: menuList,
      },
    },
    {
      label: '注销单价',
      name: 'price',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '注销单价不能为空' }]
        : [],
      baseType: 'InputNumber',
      baseItem: {
        disabled: culIsShow(),
        addonAfter: '元/吨',
        style: { width: '100%' },
        placeholder: !culIsShow() ? '请输入' : '',
        onChange: () => {
          const money = (
            (Number(form.getFieldValue('price')) || 0) *
            (Number(form.getFieldValue('amount')) || 0)
          ).toFixed(5);

          form.setFieldsValue({ ...form.getFieldsValue(true), money });
        },
      },
    },
    {
      label: '注销数量',
      name: 'amount',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '注销数量不能为空' }]
        : [],
      baseType: 'InputNumber',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        addonAfter: '吨',
        style: { width: '100%' },
        onChange: () => {
          const money = (
            (Number(form.getFieldValue('price')) || 0) *
            (Number(form.getFieldValue('amount')) || 0)
          ).toFixed(5);
          form.setFieldsValue({ ...form.getFieldsValue(true), money });
        },
      },
    },
    {
      label: '注销总价',
      name: 'money',
      className: '',
      rules: !culIsShow()
        ? [{ required: true, message: '注销总价不能为空' }]
        : [],
      baseType: 'InputNumber',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '自动计算，可以修改' : '',
        addonAfter: '元',
        style: { width: '100%' },
      },
    },
    {
      label: '经办人',
      name: 'operator',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '经办人不能为空' }]
        : [],
      baseType: 'Input',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        style: { width: '100%' },
      },
    },
    {
      label: '关联订单',
      name: 'proofOrders',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '关联订单不能为空' }]
        : [{ required: false }],
      baseType: 'Text',
      baseItem: {
        style: {
          cursor: window.location.pathname.includes('detail')
            ? 'no-drop'
            : 'pointer',
          color: window.location.pathname.includes('detail')
            ? 'rgba(0, 0, 0, 0.25)'
            : '#09C199',
          position: 'relative',
          top: '5px',
        },
        value: '去关联',
        onClick: relevanceFactor,
      },
    },
    {
      label: '上传凭证截图',
      baseType: 'Upload',
      name: 'proofImgs',
      className: 'TextAreaA3',
      rules: [{ required: true, message: '请上传凭证截图' }],
      baseItem: {
        disabled: culIsShow(),
        ...upLoadObjBaseItemFn(culIsShow),
        maxCount: 3,
        fileList: [...imgPath],
        beforeUpload: file => {
          const isPNG =
            file.type === 'image/png' ||
            file.type === 'image/jpg' ||
            file.type === 'image/jpeg';
          if (!isPNG) {
            Toast('warn', '仅支持jpg、png');
          }
          return isPNG || Upload.LIST_IGNORE;
        },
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
  ];
}
