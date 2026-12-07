/**
 * @description:流特性列表
 */
import { FC } from 'react';
import LifeCyclePageTable from '../../components/LifeCyclePageTable/LifeCyclePageTable';

const FlowPropertyTable: FC<{ category: number; dbId: number }> = ({
  category,
  dbId,
}) => {
  return (
    <div>
      <LifeCyclePageTable dbId={dbId} category={category} />
    </div>
  );
};

export default FlowPropertyTable;
