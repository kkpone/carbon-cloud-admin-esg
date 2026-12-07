import { request } from '@/api/request';
import { ProcessLibData } from '.';
import { InfoData } from '@/views/subModules/CarbonFootprintModel/type';

/** 查询过程库列表 */
export const getProcessLibList = (
  params: Partial<Pick<ProcessLibData, 'name' | 'type' | 'status'>> & {
    pageNum: number;
    pageSize: number;
  },
) =>
  request<{ data: { total: number; rows: ProcessLibData[] } }>({
    method: 'get',
    url: '/footprint3/libProcess/list',
    params,
  });

/** 过程库 - 添加过程 */
export function postProcessAdd(data: Record<string, any>) {
  return request<{ code: number; data: number }>({
    method: 'post',
    url: 'footprint3/libProcess/addView',
    data,
  });
}

/** 过程库 - 过程详情 */
export const getProcess = (params: { id: string }) =>
  request<{ code: number; msg: string; data: InfoData }>({
    method: 'get',
    url: '/footprint3/libProcess/info',
    params,
  });

/** 删除过程库 */
export const postProcessLibDelete = (data: Pick<ProcessLibData, 'id'>) =>
  request({
    method: 'post',
    url: '/footprint3/libProcess/delete',
    data,
  });
