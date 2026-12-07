/**
 * @description:流列表
 */
import { FC } from 'react';
import LifeCyclePageTable from '../../components/LifeCyclePageTable/LifeCyclePageTable';

const FlowTable: FC<{ category: number; dbId: number }> = ({
  category,
  dbId,
}) => {
  return (
    <div>
      <LifeCyclePageTable dbId={dbId} category={category} />
    </div>
  );
};

export default FlowTable;
