import { FormInstance } from 'antd';
import { ListArrType } from '../component/From';
import { DetailImgs } from '../service';
import { upLoadObjBaseItemFn } from './uploadItem';

export function returnGoodsArr(
  culIsShow: () => boolean,
  imgPath: DetailImgs[],
  getIimgPath: React.Dispatch<React.SetStateAction<DetailImgs[]>>,
  detailImgs: DetailImgs[],
  getDetailImgs: React.Dispatch<React.SetStateAction<DetailImgs[]>>,
  changeType: { [key: string]: any },
  getChangeType: React.Dispatch<{ [key: string]: any }>,
  form: FormInstance,
  menuList: { label: string; value: string }[],
  CarbonGoodsType: { label: string; value: string }[],
): ListArrType[] {
  return [
    {
      label: '商品名称',
      name: 'goodsName',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '商品名称不能为空' }]
        : [],
      baseType: 'Input',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        maxLength: 50,
      },
    },
    {
      label: '商品单价',
      baseType: 'InputNumber',
      name: 'price',
      className: 'a1',
      rules: !culIsShow()
        ? [
            { required: true, message: '商品单价不能为空' },
            {
              pattern: /^\d+(\.\d{0,2})?$/,
              message: '输入正确数值格式',
            },
          ]
        : [],
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        min: 0.01,
        max: 10000000,
        style: { width: '100%' },
        addonAfter: '元',
      },
    },
    {
      label: '商品库存',
      baseType: 'InputNumber',
      name: 'amount',
      className: 'a1',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
        min: 0,
        defaultValue: 0,
        maxLength: 10000000,
        style: { width: '100%' },
        addonAfter: form.getFieldValue('type') === '绿证' ? '张' : '吨',
      },
    },
    {
      label: '商品编码',
      baseType: 'Input',
      name: 'goodsUid',
      className: 'a10',
      rules: !culIsShow()
        ? [
            { required: true, message: '商品编码不能为空' },
            {
              pattern: /^[a-zA-Z0-9_-]+$/,
              message: '标识符只能为大小写字母、数字和下划线',
            },
          ]
        : [],
      baseItem: {
        disabled: culIsShow() || window.location.pathname.includes('edit'),
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '减排量来源项目名称',
      name: 'itemName',
      className: 'a11',
      rules: !culIsShow() ? [{ required: true }] : [],
      baseType: 'Input',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请输入' : '',
        maxLength: 50,
        style: { width: '100%' },
      },
    },
    {
      label: '商品类型',
      baseType: 'Select',
      name: 'type',
      className: 'a4',
      rules: !culIsShow()
        ? [{ required: true, message: '商品类型不能为空' }]
        : [],
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '请选择' : '',
        style: { width: '100%' },
        options: CarbonGoodsType,
        onChange: e => {
          //@ts-ignore
          getChangeType({
            ...changeType,
            type: e,
          });
          form.getFieldsValue({
            ...form.getFieldsValue(true),
            type: e,
          });
        },
      },
    },
    {
      label: '应用渠道',
      baseType: 'Select',
      name: 'channel',
      className: 'a8',
      rules: !culIsShow()
        ? [{ required: true, message: '应用渠道不能为空' }]
        : [],
      baseItem: {
        disabled: culIsShow(),
        style: { width: '100%' },
        mode: 'multiple',
        options: menuList,
      },
    },
    {
      label: '是否展示',
      baseType: 'RadioGroup',
      name: 'showFlag',
      className: 'a9',
      rules: !culIsShow() ? [{ required: true, message: '是否展示' }] : [],
      style: { width: '100%' },
      baseItem: {
        disabled: culIsShow(),
        options: [
          { label: '是', value: '1' },
          { label: '否', value: '0' },
        ],
      },
    },

    {
      label: '商品简介',
      baseType: 'TextArea',
      name: 'info',
      className: 'TextAreaA1',
      rules: !culIsShow()
        ? [{ required: true, message: '商品简介不能为空' }]
        : [],
      baseItem: {
        disabled: culIsShow(),
        placeholder: '最多输入500个字符',
        style: { width: '66%' },
        showCount: true,
        maxLength: 500,
      },
    },
    {
      label: '备注',
      baseType: 'TextArea',
      name: 'remark',
      className: 'TextAreaA2',
      baseItem: {
        disabled: culIsShow(),
        placeholder: '最多输入500个字符',
        style: { width: '66%' },
        showCount: true,
        maxLength: 500,
      },
    },
    {
      label: '商品缩略图',
      baseType: 'Upload',
      name: 'goodsImgs',
      className: 'TextAreaA3',
      rules: !culIsShow()
        ? [{ required: true, message: '商品缩略图不能为空' }]
        : [],
      baseItem: {
        ...upLoadObjBaseItemFn(culIsShow),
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
    {
      label: '商品详情图',
      baseType: 'Upload',
      name: 'detailImgs',
      className: 'TextAreaA4',
      baseItem: {
        ...upLoadObjBaseItemFn(culIsShow),
        maxCount: 1,
        fileList: [...detailImgs],
        onChange: ({ fileList: newFileList }) => {
          const newArr = newFileList.map((item, index) => {
            if (item.status === 'done' && item.originFileObj) {
              if (item.response.code === 200) {
                return { ...item.response.data, uid: index };
              }
            }
            return item;
          });
          getDetailImgs([...newArr]);
        },
      },
    },

    // {
    //   label: '项目购买单价',
    //   name: 'itemPrice',
    //   className: 'a1',
    //   rules: [],
    //   baseType: 'InputNumber',
    //   baseItem: {
    //     disabled: culIsShow(),
    //     placeholder: !culIsShow() ? '请输入' : '',
    //     min: 0.01,
    //     max: 10000000,
    //     style: { width: '100%' },
    //     addonAfter: '元',
    //   },
    // },
    // {
    //   label: '项目购买数量',
    //   name: 'itemAmount',
    //   className: 'a1',
    //   rules: [],
    //   baseType: 'InputNumber',
    //   baseItem: {
    //     disabled: culIsShow(),
    //     placeholder: !culIsShow() ? '请输入' : '',
    //     min: 0.001,
    //     max: 10000000,
    //     style: { width: '100%' },
    //     addonAfter: '吨',
    //   },
    // },
    {
      label: '项目描述',
      baseType: 'TextArea',
      name: 'itemInfo',
      className: 'TextAreaA5',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '最多输入500个字符' : '',
        style: { width: '66%' },
        showCount: true,
        maxLength: 500,
      },
    },
    {
      label: '备注2',
      baseType: 'TextArea',
      name: 'itemRemark',
      className: 'TextAreaA6',
      baseItem: {
        disabled: culIsShow(),
        placeholder: !culIsShow() ? '最多输入500个字符' : '',
        style: { width: '66%' },
        showCount: true,
        maxLength: 500,
      },
    },
  ];
}
