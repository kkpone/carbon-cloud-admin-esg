import { useEffect, useState } from 'react';
import { listALLByDictTypeBatch } from '@/api/api';
import { Dicts } from '@/views/emission/utils/index-type';

export const useCarbonFootprintProductType = () => {
  const [productType, setProductType] = useState<Dicts[]>([]);
  useEffect(() => {
    listALLByDictTypeBatch({ dictTypes: 'Carbon_Footprint' }).then(
      ({ data }) => {
        setProductType(data?.data?.Carbon_Footprint || []);
      },
    );
  }, []);
  return [productType];
};
