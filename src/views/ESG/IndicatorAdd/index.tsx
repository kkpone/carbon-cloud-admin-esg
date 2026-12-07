import useUrlState from '@ahooksjs/use-url-state';
import { FC } from 'react';

import IndicatorDetails from '../components/IndicatorDetails';

const IndicatorAdd: FC = () => {
  const [searchParams] = useUrlState<{ parentIds: string }>({ parentIds: '' });

  const parentIds = searchParams.parentIds as string;
  const parentIdArr = parentIds.split(',').map((id: string) => Number(id));
  return (
    <IndicatorDetails
      parentIds={
        parentIdArr.length > 1 &&
        parentIdArr.every(id => !Number.isNaN(Number(id)))
          ? parentIdArr
          : undefined
      }
    />
  );
};

export default IndicatorAdd;
