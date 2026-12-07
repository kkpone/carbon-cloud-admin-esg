import { request } from '@/api/request';
import { CascadeDicts } from '@/views/components/FactorAdd/FactorAddTabs/type';

// 单位级联显示
export function getListDictTypeAndDataByType(params: any) {
  return request<{ data: CascadeDicts[] }>({
    method: 'GET',
    url: `/system/enum/listDictTypeAndDataByType`,
    params,
  });
}
