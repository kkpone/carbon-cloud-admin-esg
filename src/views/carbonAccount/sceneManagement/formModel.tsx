import { FromItemProps } from '@/components/FormUtil/type';
import { formItemInitInput } from '@/components/FormUtil/util';

/**
 * 场景管理的表单---表单通用组件
 */
export const SceneManagementFormItem = (
  isEdit: boolean,
): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('场景类型', 'sceneTypeName', false),
      rightOff: 16,
      props: {
        bordered: false,
        disabled: true,
      },
    },
    {
      ...formItemInitInput('场景名称', 'sceneName', true),
      rightOff: 16,
      props: {
        maxLength: 50,
      },
    },
    {
      ...formItemInitInput('减碳系数', 'rate', true),
      rulesCustom: [
        () => ({
          validator(_: any, Val: string) {
            const validatorVal = `${Val}`;
            const rel = /^\d*\.?\d+$/;
            if (!validatorVal) {
              return Promise.reject(new Error('减碳系数必填项'));
            }
            if (validatorVal && !rel.test(validatorVal)) {
              return Promise.reject(new Error('请输入小数或者正数'));
            }
            if (validatorVal && validatorVal.includes('.')) {
              const arr = validatorVal.split('.');
              if (arr[1].length > 5) {
                return Promise.reject(new Error('小数点最多支持5位'));
              }
            }
            if (validatorVal && Number(validatorVal) < 0) {
              return Promise.reject(new Error('减碳系数必须大于0'));
            }
            if (validatorVal && Number(validatorVal) >= 10000000) {
              return Promise.reject(new Error('最大可输入9999999.99999'));
            }
            return Promise.resolve();
          },
        }),
      ],
    },
  ];
  return data.map((item: FromItemProps<any>) => {
    const d = item;
    if (!d.col) {
      d.col = 8;
    }
    if (!isEdit) {
      d.rules = false;
      d.placeholder = ' ';
      d.props = {
        ...d.props,
        disabled: true,
      };
    }
    return {
      ...d,
    };
  });
};
