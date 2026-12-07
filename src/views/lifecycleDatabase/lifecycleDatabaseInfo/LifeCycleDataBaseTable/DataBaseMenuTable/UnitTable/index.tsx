/**
 * @description:单位组列表
 */
import { FC } from 'react';
import LifeCyclePageTable from '../../components/LifeCyclePageTable/LifeCyclePageTable';

const UnitTable: FC<{ category: number; dbId: number }> = ({
  category,
  dbId,
}) => {
  return (
    <div>
      <LifeCyclePageTable dbId={dbId} category={category} />
    </div>
  );
};

export default UnitTable;
