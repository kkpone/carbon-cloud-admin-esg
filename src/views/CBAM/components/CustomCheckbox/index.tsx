import { observer } from '@formily/react';
import { Checkbox } from 'antd';
import { isNil } from 'lodash-es';

const CustomCheckbox = observer<{
  value?: 0 | 1;
  onChange: (val: number) => void;
}>(props => {
  const { value, onChange, ...rest } = props;

  const checked = isNil(value) ? undefined : !value;
  return (
    <Checkbox
      checked={checked}
      onChange={e => onChange(e.target.checked ? 0 : 1)}
      {...rest}
    />
  );
});

export default CustomCheckbox;
