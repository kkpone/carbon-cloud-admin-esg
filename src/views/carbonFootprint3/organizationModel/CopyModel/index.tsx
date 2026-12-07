import { useMount } from 'ahooks';
import { FC, useState } from 'react';
import useUrlState from '@ahooksjs/use-url-state';
import { useHistory } from 'react-router-dom';
import { getCopyData } from '../service';
import { InfoData } from '@/views/subModules/CarbonFootprintModel/type';
import CarbonFootprintModel from '@/views/subModules/CarbonFootprintModel';
import { listALLByDictTypeBatch } from '../../service';
import { Dicts } from '@/hooks/useFieldUnitDictSource';
import { RouteMaps } from '@/router';

type UrlStateProps = {
  id?: string;
};

const OrgCopyModel: FC = () => {
  const history = useHistory();
  /** 页面链接上参数 */
  const [urlState] = useUrlState<UrlStateProps>();

  /** 获取info */
  const [modelInfo, setModelInfo] = useState<InfoData>();

  /**
   * 更新最新的info
   */
  const updateInfo = async (id?: number) => {
    if (id) {
      history.push(
        `${RouteMaps.carbonFootprintSystemDetail}?id=${id}&status=${1}`,
      );
    }
  };

  useMount(async () => {
    const { data } = await getCopyData({ id: urlState.id });
    const dic = await listALLByDictTypeBatch<{ factorUnitM: Dicts[] }>({
      dictTypes: 'factorUnitM',
    });
    const unitOption = dic.data.data.factorUnitM;

    const findCode = unitOption.find(
      item => item.dictValue === data.data.unitCode,
    );

    setModelInfo({
      ...data.data,
      modelName: `${data.data.productName}(复制)`,
      industry: [],
      unitCodeArr: JSON.stringify([findCode?.sourceType, findCode?.dictValue]),
      accountStatus: 0,
    });
  });

  return (
    <div style={{ padding: 0 }}>
      {modelInfo && (
        <CarbonFootprintModel
          isBoss
          noIndustry
          copyStatus
          info={modelInfo}
          updateInfo={updateInfo}
        />
      )}
    </div>
  );
};

export default OrgCopyModel;
