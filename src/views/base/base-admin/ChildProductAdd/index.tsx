import { FC } from 'react';
import { useParams } from 'react-router-dom';
import ChildProduct from '../ChildProduct';

const ChildProductAdd: FC = () => {
  const { parentProductId } = useParams<{ parentProductId: string }>();

  return <ChildProduct parentProductId={parentProductId} isEdit />;
};

export default ChildProductAdd;
