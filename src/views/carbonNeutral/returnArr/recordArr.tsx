import { FormInstance, Upload } from 'antd';
import { RouterProps } from 'react-router-dom';
import { ListArrType } from '../component/From';
import { DetailImgs, getAllUser } from '../service';
import { Toast } from '@/utils/verifty';
import { testFlag } from '../utils/columns';
import { upLoadObjBaseItemFn } from './uploadItem';

export function returnRecordArr(
  culIsShow: () => boolean,
  imgPath: DetailImgs[],
  getIimgPath: React.Dispatch<React.SetStateAction<DetailImgs[]>>,
  detailImgs: DetailImgs[],
  getDetailImgs: React.Dispatch<React.SetStateAction<DetailImgs[]>>,
  history: RouterProps['history'],
  form: FormInstance,
  orgList: { label: string; value: string }[],
  usersData: { label: string; value: string }[],
  goodsData: { label: string; value: string }[],
  menuList: { label: string; value: string }[],
  getChangeData: React.Dispatch<
    React.SetStateAction<{ label: string; value: string }[]>
  >,
  getUsersData: React.Dispatch<
    React.SetStateAction<{ label: string; value: string }[]>
  >,
  changeData: { [key: string]: any },
  isOrderFrom: boolean,
): ListArrType[] {
  return [
    {
      label: '组织名称',
      name: 'companyName',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '组织名称不能为空' }]
        : [],
      baseType: 'Select',
      baseItem: {
        disabled: ['edit', 'show'].some(
          item => history.location.pathname.indexOf(item) >= 0,
        ),
        placeholder: !culIsShow() ? '请输入' : '',
        style: { width: '100%' },
        options: orgList,
        onChange: async (e, option) => {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            // @ts-ignore
            companyNum: option.companyNum,
            // @ts-ignore
            companyName: option.label,
            // @ts-ignore
            companyId: option?.companyId,
          });
          // @ts-ignore
          getChangeData({
            ...form.getFieldsValue(true),
            // @ts-ignore
            companyId: option?.companyId,
          });
          await getAllUser({
            page: '1',
            size: '1000',
            // @ts-ignore
            companyId: option?.companyId,
          }).then(({ data }) => {
            const arr = data.data.map((item: { userName: string }) => {
              return {
                label: item.userName,
                value: item.userName,
              };
            });
            getUsersData(arr);
          });
        },
      },
    },
    {
      label: '组织编码',
      name: 'companyNum',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '组织编码不能为空' }]
        : [],
      baseType: 'Input',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '用户账号',
      name: 'userName',
      className: 'a1',
      baseType: 'Select',
      baseItem: {
        disabled:
          ['edit', 'show'].some(
            item => history.location.pathname.indexOf(item) >= 0,
          ) || !changeData.companyNum,
        placeholder: !culIsShow() ? '请输入' : '',
        style: { width: '100%' },
        options: usersData,
      },
    },
    {
      label: '购买商品名称',
      name: 'goodsName',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '购买商品名称不能为空' }]
        : [],
      baseType: 'Select',
      baseItem: {
        disabled: ['edit', 'show'].some(
          item => history.location.pathname.indexOf(item) >= 0,
        ),
        placeholder: !culIsShow() ? '请输入' : '',
        style: { width: '100%' },
        options: goodsData,
        onChange: (e, options) => {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            // @ts-ignore
            goodsId: options.value,
            // @ts-ignore
            goodsName: options.label,
          });
          getChangeData({
            ...form.getFieldsValue(true),
            // @ts-ignore
            goodsId: options.value,
            // @ts-ignore
            goodsName: options.label,
          });
        },
      },
    },
    {
      label: '支付金额',
      name: 'payMoney',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '支付金额不能为空' }]
        : [],
      baseType: 'InputNumber',
      baseItem: {
        disabled: ['edit', 'show'].some(
          item => history.location.pathname.indexOf(item) >= 0,
        ),
        placeholder: !culIsShow() ? '请选择' : '',
        addonAfter: '元',
        style: { width: '100%' },
      },
    },
    {
      label: '购买数量',
      name: 'buyAmount',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '购买数量不能为空' }]
        : [],
      baseType: 'InputNumber',
      baseItem: {
        disabled: ['edit', 'show'].some(
          item => history.location.pathname.indexOf(item) >= 0,
        ),
        placeholder: !culIsShow() ? '请选择' : '',
        addonAfter: '吨',
        style: { width: '100%' },
      },
    },
    {
      label: '渠道来源',
      name: 'channel',
      className: 'a1',
      rules: !culIsShow()
        ? [{ required: true, message: '渠道来源不能为空' }]
        : [],
      baseType: 'Select',
      baseItem: {
        placeholder: !culIsShow() ? '请选择' : '',
        style: { width: '100%' },
        options: menuList,
        disabled: culIsShow(),
      },
    },
    {
      label: '是否测试数据',
      name: 'testFlag',
      className: 'a1',
      rules: !culIsShow()
        ? [
            { required: true, message: '是否测试数据不能为空' },
            { type: 'string', max: 50, message: '输入最多50字符' },
          ]
        : [],
      baseType: 'Select',
      baseItem: {
        placeholder: !culIsShow() ? '请选择' : '',
        style: { width: '100%' },
        options: testFlag,
        disabled: culIsShow(),
      },
    },
    // {
    //   label: '凭证ID',
    //   baseType: 'Input',
    //   name: 'id',
    //   className: 'TextAreaA3',
    //   rules: [],
    //   baseItem: {
    //     disabled: true,
    //   },
    // },
    // {
    //   label: '凭证截图',
    //   baseType: 'Upload',
    //   name: 'proofImgs',
    //   className: 'TextAreaA4',
    //   rules: [],
    //   baseItem: {
    //     ...upLoadObjBaseItemFn(culIsShow),
    //     maxCount: 5,
    //     style: {
    //       display: history.location.pathname.includes('show')
    //         ? 'block'
    //         : 'none',
    //     },
    //     fileList: [...imgPath],
    //     disabled: true,
    //     onChange: ({ fileList: newFileList }) => {
    //       const newArr = newFileList.map((item, index) => {
    //         if (item.status === 'done' && item.originFileObj) {
    //           if (item.response.code === 200) {
    //             return { ...item.response.data, uid: index };
    //           }
    //         }
    //         return item;
    //       });
    //       getIimgPath([...newArr]);
    //     },
    //   },
    // },
    {
      label: '上传支付截图',
      baseType: 'Upload',
      name: 'payImgs',
      className: 'TextAreaA5',
      rules: isOrderFrom
        ? [{ required: true, message: '上传支付截图不能为空' }]
        : [],
      baseItem: {
        ...upLoadObjBaseItemFn(culIsShow),
        maxCount: 5,
        disabled: !isOrderFrom,
        fileList: [...detailImgs],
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
          getDetailImgs([...newArr]);
        },
      },
    },
  ];
}
