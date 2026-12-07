// /system/gas/listGas',

import { request } from '@/api/request';
import { FactorSources } from '@/views/emission/utils/index-type';
import { CascadeDicts } from './type';

// 因子信息 - 表格
export function getFactorTableListGas() {
  return request<{ data: FactorSources }>({
    method: 'get',
    url: '/system/gas/listGas',
  });
}

// 因子级联显示的单位
export function getListDictTypeAndDataByType(params: any) {
  return request<{ data: CascadeDicts[] }>({
    method: 'GET',
    url: `/system/enum/listDictTypeAndDataByType`,
    params,
  });
}
