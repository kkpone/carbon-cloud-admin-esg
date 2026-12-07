import { request } from '@/api/request';

import { MeasuresType } from './type';

export const getMeasuresList = (data: {
  channelType: number;
  pageNum: number;
  pageSize: number;
  type?: string;
  name?: string;
  feasibility?: string;
  status?: string;
  scopeValues?: string[][];
  companyName?: string;
}) => {
  return request<{ total: number; rows: MeasuresType[] }>({
    method: 'post',
    url: '/enterprise/reduce/measure/list',
    data,
  });
};

export const addMeasures = (data: MeasuresType) => {
  return request<{ code: number; msg: string }>({
    method: 'post',
    url: 'enterprise/reduce/measure/add',
    data,
  });
};

export const getMeasures = (params: { id: number }) => {
  return request<{ data: MeasuresType }>({
    method: 'get',
    url: '/enterprise/reduce/measure/info',
    params,
  });
};

export const editMeasures = (data: MeasuresType) => {
  return request<{ code: number; msg: string }>({
    method: 'post',
    url: '/enterprise/reduce/measure/edit',
    data,
  });
};

export const copyMeasures = (data: { id: number }) => {
  return request({
    method: 'post',
    url: '/enterprise/reduce/measure/copy',
    data,
  });
};

export const validateFormula = (
  data: {
    formulaString: string;
    variateIds: string[];
  },
  controller?: AbortController,
) => {
  return request<{ data: boolean }>({
    signal: controller?.signal,
    method: 'post',
    url: '/enterprise/reduce/measure/validate/formula',
    data,
  });
};

export const editMeasuresStatus = (data: { id: number; status: number }) => {
  return request({
    method: 'post',
    url: '/enterprise/reduce/measure/edit/status',
    data,
  });
};

export const getUseCountRecord = (params: {
  id: number;
  pageNum: number;
  pageSize: number;
}) => {
  return request<{
    data: {
      id: number;
      reduceMeasureId: number;
      companyId: number;
      companyName: string;
      companyNum: string;
      accountNumber: string;
    }[];
  }>({
    url: '/enterprise/reduce/measure/list/record',
    params,
  });
};
