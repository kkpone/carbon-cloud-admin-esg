/**
 * 切换核算标签类型 动态赋值到底部回显
 */
import { Field } from '@formily/core';

const useFieldUnitCodeValue = async (field: Field) => {
  if (!field.value?.unitCode) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { form } = field;
    const accountPath = 'accountObj.perEmissionObj';

    const accountValue = form.getValuesIn(accountPath);

    field.setValue({
      unitCode: accountValue?.unitCode,
    });
  }
};

export default useFieldUnitCodeValue;
