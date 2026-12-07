import useUrlState from '@ahooksjs/use-url-state';
import { FC } from 'react';
import { useParams } from 'react-router-dom';

import IndicatorDetails from '../components/IndicatorDetails';

const IndicatorEdit: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useUrlState<{ parentIds: string }>({ parentIds: '' });

  const parentIds = searchParams.parentIds as string;
  const parentIdArr = parentIds.split(',').map((id: string) => Number(id));
  return (
    <IndicatorDetails
      id={Number(id)}
      parentIds={
        parentIdArr.length > 1 &&
        parentIdArr.every(id => !Number.isNaN(Number(id)))
          ? parentIdArr
          : undefined
      }
    />
  );
};

export default IndicatorEdit;
