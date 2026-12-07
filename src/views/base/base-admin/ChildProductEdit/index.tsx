import { FC } from 'react';
import { useParams } from 'react-router-dom';
import ChildProduct from '../ChildProduct';

const ChildProductEdit: FC = () => {
  const { parentProductId, childProductId } = useParams<{
    parentProductId: string;
    childProductId: string;
  }>();

  return (
    <ChildProduct
      parentProductId={parentProductId}
      id={childProductId}
      isEdit
    />
  );
};

export default ChildProductEdit;
