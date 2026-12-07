/**
 * 减碳 - 减碳分布与上方一致动态联动
 */
import { Field } from '@formily/core';
import { FormilyStageListValue } from '../../type';

const useFieldStageListValue = async (field: Field) => {
  const accountStagelistPath = 'accountObj.stageList';
  if (!field.value || field.value?.length === 0) {
    const { form } = field;
    const accountStagelistValue: FormilyStageListValue[] =
      form.getValuesIn(accountStagelistPath);
    const stageListVal = accountStagelistValue.map(list => {
      return {
        ...list,
        emissionTotal: null,
      };
    });
    field.setValue(stageListVal);
  }
};

export default useFieldStageListValue;
