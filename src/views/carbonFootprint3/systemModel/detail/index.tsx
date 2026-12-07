/**
 * 系统详情页面
 */
import useUrlState from '@ahooksjs/use-url-state';
import { useState } from 'react';
import { useMount } from 'ahooks';
import { useHistory } from 'react-router-dom';
import CarbonFootprintModel from '@/views/subModules/CarbonFootprintModel';
import style from './index.module.less';
import { getBasicFormInfo } from '../service';
import { SystemModelListData } from '../type';
import { RouteMaps } from '@/router';

type UrlStateProps = {
  id?: string;
  /** 1 编辑 2 只读*/
  status?: number;
  stepValue?: number;
  accountId?: number;
  listOrGraph?: string;
};

const SystemModelDetail = () => {
  const history = useHistory();
  /** 页面链接上参数 */
  const [urlState] = useUrlState<UrlStateProps>();

  /** 模型的基本信息 */
  const [modelInfo, setModelInfo] = useState<SystemModelListData>();

  const getModelInfo = async (id?: number) => {
    const { data } = await getBasicFormInfo({
      id: id || urlState.id,
    });
    setModelInfo(data.data);
  };

  /**
   * 更新最新的info
   */
  const updateInfo = async (id?: number) => {
    await getModelInfo(id);
  };

  useMount(async () => {
    if (urlState.id) {
      await getModelInfo();
    }
  });
  return (
    <div className={style.systemModelDetail}>
      <CarbonFootprintModel
        isBoss
        backFunc={() => history.push(RouteMaps.carbonFootprintSystem)}
        info={
          modelInfo
            ? {
                ...modelInfo,
                industry: JSON.parse(modelInfo.industry) as string[][],
              }
            : undefined
        }
        updateInfo={updateInfo}
      />
    </div>
  );
};

export default SystemModelDetail;
