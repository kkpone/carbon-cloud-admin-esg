/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2023-01-16 15:28:54
 * @LastEditors: hanguoqiang guoqiang@carbonstop.net
 * @LastEditTime: 2023-04-12 11:48:49
 */
import { request } from '@/api/request';

import { ServiceLabelItemInfo } from './components/CollapseLabel/type';
import { AuditInfo, ColUmsType, Formul, GasType } from '../service';
import {
  FactorInfo,
  FactorInfoForms,
  FactorSources,
} from '../utils/index-type';
/** 我的因子详情 */
export function apiMarkQuery(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: FactorInfo;
    total: number;
  }>({
    method: 'get',
    url: '/system/mark/query',
    params,
  });
}

/** 排放，审核因子详情 */
export function apiFactorQuery(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data:
      | {
          business: string;
          auditInfo: AuditInfo;
          labelFactor: string;
          gasData: ColUmsType[];
          formulaData: {
            carbonFactorFormula: GasType[];
            carbonFactorGas: Formul[];
          };
          carbonFactorLabelList: ServiceLabelItemInfo[];
        }
      | any;
    total: number;
  }>({
    method: 'get',
    url: '/system/factor/query',
    params,
  });
}

export function apiListGas() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: FactorSources;
    total: number;
  }>({
    method: 'get',
    url: '/system/gas/listGas',
  });
}

/**
 * 新增因子时获取default id
 */
export const getFactorSourceId = () => {
  return request<{ data: { factorSourceId: string } }>({
    method: 'get',
    url: '/system/factor/getFactorSourceId',
  });
};

/**
 * @description 30. 因子库–>排放因子-编辑排放因子
 */
export function apiEmissionFactorEdit(
  data: Partial<
    FactorInfoForms & { id: string; factorId: string; searchId?: string }
  >,
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: '/system/mark/addByFactor',
    data,
  });
}
/**
 * @description 30. 我的因子库->编辑我的排放因子 保存
 */
export function apiMineFactorEdit(
  data: Partial<
    FactorInfoForms & { id: string; factorId: string; searchId?: string }
  >,
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: '/system/mark/edit',
    data,
  });
}

/**
 * @description 30. 我的因子库->编辑我的排放因子 提交
 */
export function apiMineFactorSubmit(
  data: Partial<
    FactorInfoForms & { id: string; factorId: string; searchId?: string }
  >,
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: '/system/mark/editSubmit',
    data,
  });
}
/**
 * @description 30. 我的因子库–>编辑我的排放因子
 */
export function apiMineFactorAdd(
  data: Partial<
    FactorInfoForms & {
      id: string;
      factorId: string;
      searchId?: string;
    }
  >,
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: '/system/mark/add',
    data,
  });
}

export const downloadSourceTempCheck = () => {
  return request<{ code: number }>({
    method: 'get',
    url: '/system/factor/source/template',
  });
};

interface FactorLabelTypeTreeResponse {
  msg: string;
  code: number;
  data: DataType[];
}

export interface DataType {
  dictLabel: string;
  dictValue: string;
  transportFuelList: Dict[];
  transportTypeList: TransportType[];
  id: number;
  dictType: string;
  discardTypeList: Dict[];
  ghgTypeList: Dict[];
  travelSceneList: Dict[];
  energyStageList: Dict[];
  energyTypeList: Dict[];
  waterTypeList: Dict[];
}

export interface Dict {
  dictLabel: string;
  dictValue: string;
  id: number;
  dictType: string;
  enumList: Dict[];
}

interface TransportType {
  dictLabel: string;
  dictValue: string;
  computeTypeList: ComputeType[];
  transportToolList: TransportTool[];
  relatedValue: string | null;
  dictType: string;
}

interface ComputeType {
  dictLabel: string;
  dictValue: string;
  id: number;
  dictType: string;
}

interface TransportTool {
  dictLabel: string;
  dictValue: string;
  relatedValue: string | null;
  dictType: string;
}

export const factorLabelTypeTree = () => {
  return request<FactorLabelTypeTreeResponse>({
    method: 'get',
    url: '/system/enum/factorLabelTypeTree',
  });
};

export const editFactorLevel = (params: {
  id: string;
  factorLevel: string;
}) => {
  return request({
    method: 'get',
    url: '/system/audit/edit/factorLevel',
    params,
  });
};

export const editFactorLevelFromLibrary = (params: {
  id: string;
  factorLevel: string;
}) => {
  return request({
    method: 'get',
    url: '/system/factor/edit/factorLevel',
    params,
  });
};

export const getFactorLabelSearchText = (params: {
  searchType: string;
  content: string;
}) => {
  return request<{ data: string[] }>({
    method: 'get',
    url: '/system/enum/factorLabelTypeSearch',
    params,
  });
};

export type RecordType = {
  operator: string;
  time: string;
  editFields: {
    fieldName: string;
    newValue: string;
    oldValue: string;
  }[];
  labelList: {
    changeType: string;
    changes: {
      fieldName: string;
      newValue: string;
      oldValue: string;
    }[];
    labelType: string;
  }[];
  factorRelated: string;
};

export const queryRecord = (params: { id: string }) => {
  return request<{ data: { records: RecordType[] } }>({
    method: 'get',
    url: '/system/mark/queryRecord',
    params,
  });
};

export interface EmissionSourceTypeItem {
  dictValue: string;
  dictLabel?: string;
  counts: number;
  lifeCycle: string;
}

/**
 * 获取排放源类型数据
 */
export const getFactorLabelTypeDataEmission = (params: {
  pageNum?: number;
  pageSize?: number;
}) => {
  return request<EmissionSourceTypeItem[]>({
    method: 'get',
    url: '/system/factor/getFactorLabelTypeDataEmission',
    params,
  });
};
