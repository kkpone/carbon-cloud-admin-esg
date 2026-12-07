import { Tabs } from 'antd';
import { FC, useState } from 'react';

import { useScope } from '@/hooks/useQuery';

import CustomMeasures from './CustomMeasures';
import SystemMeasures from './SystemMeasures';

const ReductionMeasuresLib: FC = () => {
  const [tabKey, setTabKey] = useState('system');

  const scopeDict = useScope();

  return (
    <Tabs
      activeKey={tabKey}
      destroyInactiveTabPane
      items={[
        {
          label: '系统措施',
          key: 'system',
          children: <SystemMeasures scopeDict={scopeDict} />,
        },
        {
          label: '用户自建措施',
          key: 'custom',
          children: (
            <CustomMeasures scopeDict={scopeDict} changeTab={setTabKey} />
          ),
        },
      ]}
      onChange={setTabKey}
    />
  );
};

export default ReductionMeasuresLib;
