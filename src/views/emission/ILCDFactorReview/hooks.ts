import { useEffect, useState } from 'react';

import { Toast } from '@/utils/verifty';
import {
  apiGetILCDDataDerivationTypeStatusList,
  apiGetILCDDataSetPublishStatusList,
  apiGetILCDDataSourceTypeList,
  apiGetILCDFlowTypeList,
  apiGetILCDImpactCategoryList,
  apiGetILCDImpactIndicatorList,
  apiGetILCDLciMethodPrincipleList,
  apiGetILCDLciaMethodList,
  apiGetILCDLicenseTypeList,
  apiGetILCDProductModelFlowItemIntegrityList,
  apiGetILCDUncertaintyDistributionTypeList,
} from './service';
import { CcdbLciaMethodMaster, IlcdSelectResp } from './type';

/** BasicInfo - 数据集的发布状态及工作流阶段 */
export const useILCDDataSetPublishStatusEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDDataSetPublishStatusList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取发布状态列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** BasicInfo - 数据集的许可协议类型 */
export const useILCDLicenseTypeEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDLicenseTypeList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取许可协议类型列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** ModelingAndVerification - 生命周期清单（LCI）方法原则 */
export const useILCDLciMethodPrincipleEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDLciMethodPrincipleList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取LCI方法原则列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** ModelingAndVerification - 产品模型的流项完整性 */
export const useILCDProductModelFlowItemIntegrityEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDProductModelFlowItemIntegrityList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取流项完整性列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** UprData / LciaResult - 不确定性分布类型 */
export const useILCDUncertaintyDistributionTypeEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDUncertaintyDistributionTypeList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取不确定性分布类型列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** UprData - 数据来源类型 */
export const useILCDDataSourceTypeEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDDataSourceTypeList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取数据来源类型列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** UprData - 数据获取方式 */
export const useILCDDataDerivationTypeStatusEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDDataDerivationTypeStatusList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取数据获取方式列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** FlowSelectModal - 流类型 */
export const useILCDFlowTypeEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>([]);
  useEffect(() => {
    apiGetILCDFlowTypeList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取流类型列表失败');
        return;
      }
      setEnums(data?.data ?? []);
    });
  }, []);
  return enums;
};

/** LciaResult - LCIA方法列表 */
export const useILCDLciaMethodEnums = () => {
  const [enums, setEnums] = useState<CcdbLciaMethodMaster[]>();
  useEffect(() => {
    apiGetILCDLciaMethodList({ pageNum: 1, pageSize: 1000000 }).then(
      ({ data }) => {
        if (data?.code !== 200) {
          Toast('error', data?.msg || '获取LCIA方法列表失败');
          return;
        }
        setEnums(data?.data?.list || data?.data?.records || []);
      },
    );
  }, []);
  return enums;
};

/** LciaResult - LCIA方法-影响类别 */
export const useILCDImpactCategoryEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDImpactCategoryList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取影响类别列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};

/** LciaResult - LCIA方法-影响指标 */
export const useILCDImpactIndicatorEnums = () => {
  const [enums, setEnums] = useState<IlcdSelectResp[]>();
  useEffect(() => {
    apiGetILCDImpactIndicatorList().then(({ data }) => {
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取影响指标列表失败');
        return;
      }
      setEnums(data?.data);
    });
  }, []);
  return enums;
};
