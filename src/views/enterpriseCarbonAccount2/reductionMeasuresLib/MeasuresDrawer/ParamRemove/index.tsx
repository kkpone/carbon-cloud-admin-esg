import { PARAM_CHAR_SIGN } from '@components/FormulaInput';
import { ArrayField } from '@formily/core';
import { FormConsumer, observer, useField, useForm } from '@formily/react';

import { IconAlibaba } from '@/components/IconFont';
import { Toast } from '@/utils/verifty';

import { MeasuresType } from '../../type';

const ParamRemove = observer(() => {
  const { index, parent } = useField();
  const form = useForm();

  const paramArrayField = parent as ArrayField;

  const remove = () => {
    const {
      earnings = [],
      cost = [],
      reduceResult = [],
      paramItem = [],
    } = form.values as MeasuresType;

    const paramId = (paramItem || [])[index]?.id;

    const checkExist = (formula: { value: string; label: string }[]) => {
      return (formula || []).some(
        ({ value }) => value.split(PARAM_CHAR_SIGN)[0] === paramId,
      );
    };

    if (
      checkExist(earnings) ||
      checkExist(cost) ||
      reduceResult.some(item => checkExist(item.formula))
    ) {
      Toast('warning', '该参数被使用，无法删除');
    } else {
      paramArrayField.remove(index);
    }
  };
  return (
    <FormConsumer>
      {formIns =>
        formIns.readPretty ||
        (
          (formIns.values as { paramItem: MeasuresType['paramItem'] })
            .paramItem || []
        ).length <= 1 ? (
          <div>-</div>
        ) : (
          <div onClick={remove}>
            <IconAlibaba type='icon-icon_delete' />
          </div>
        )
      }
    </FormConsumer>
  );
});

export default ParamRemove;
