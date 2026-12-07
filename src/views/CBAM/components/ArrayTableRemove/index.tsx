import { ArrayTable } from '@formily/antd-v5';
import { observer } from '@formily/react';
import { Button } from 'antd';

const ArrayTableRemove = observer<{ disabled: boolean }>(({ disabled }) => {
  const index = ArrayTable.useIndex();
  const array = ArrayTable.useArray();

  return (
    <Button
      disabled={index === 0 || disabled}
      style={{ padding: 0 }}
      type='link'
      onClick={() => array?.field.remove(index)}
    >
      删除
    </Button>
  );
});

export default ArrayTableRemove;
