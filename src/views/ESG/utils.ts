import { Cascader, Input } from '@formily/antd-v5';
import { Field } from '@formily/core';

import MultiUnitSelect from './components/MultiUnitSelect';
import { INDICATOR_UNIT_TYPE } from './constant';

export const UnitFieldEffects = (field: Field, unitType: number) => {
  if (unitType === INDICATOR_UNIT_TYPE.SINGLE) {
    field.setComponent(Cascader, { disabled: false });
  } else if (unitType === INDICATOR_UNIT_TYPE.MULTI) {
    field.setComponent(MultiUnitSelect, { disabled: false });
  } else {
    field.setComponent(Input, { disabled: true });
  }
};
