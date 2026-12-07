import { AxiosResponse } from 'axios';
import { request } from '@/api/request';
import {
  EmissionLibImportParams,
  EmissionLibImportTableList,
  EmissionSoureLibraryEditForm,
  EmissionSoureLibraryMenuData,
  EmissionSoureLibraryTableData,
  EmissionSoureLibraryTableParams,
} from './type';
import { BackTableData } from '../type';
import { EMISSION_LIBTYPE } from '../constant';
import { EmissionFormDataSource } from '@/views/subModules/CarbonFootprintModel/type';

/** 排放源库 - 列表数据 */
export function getEmissionSoureLibraryTableData(
  params: Partial<EmissionSoureLibraryTableParams> & {
    pageNum: number;
    pageSize: number;
  },
) {
  return request<BackTableData<EmissionSoureLibraryTableData>>({
    method: 'get',
    url: `footprint3/libEmission/list`,
    params: {
      ...params,
      libType: EMISSION_LIBTYPE.ALL,
    },
  });
}

/** 排放源库 - 菜单分类列表 */
export function getEmissionSoureLibraryMenus() {
  return request<AxiosResponse<AxiosResponse<EmissionSoureLibraryMenuData[]>>>({
    method: 'get',
    url: `footprint3/libEmission/menu`,
  });
}

/** 排放源库 - 删除排放源 */
export function postEmissionSoureLibraryDelete(data: { id: number | string }) {
  return request<{ code: number; data: number }>({
    method: 'post',
    url: `footprint3/libEmission/delete`,
    data,
  });
}

/** 快速核算 - 导入排放源 - 确认导入 */
export function postFileImportAccountEmissionLibApi(data: {
  fileUrl: string;
  fileName?: string;
}) {
  const FD = new FormData();
  FD.append('fileUrl', data.fileUrl);
  FD.append('fileName', data.fileName || '');
  return request<{ code: number; data: number }>({
    method: 'post',
    url: `footprint3/libEmission/upload`,
    data: FD,
  });
}

/** 循环调用文件接口数据是否异步导入完毕 */
export function getSysFileStatus(params: { id: number }) {
  return request<{ data: number }>({
    method: 'get',
    url: `/footprint3/sysImportRecord/status`,
    params,
  });
}

/** 获取排放源导入的数据 */
export function getFileEmissionLibImportApi(params: EmissionLibImportParams) {
  return request<AxiosResponse<EmissionLibImportTableList[]>>({
    method: 'get',
    url: `/footprint3/sysImportRecord/query`,
    params,
  });
}

/** 排放源库 - 新增排放源 */
export function posEmissionSoureLibraryAdd(data: EmissionFormDataSource) {
  return request<{ code: number; data: number }>({
    method: 'post',
    url: `footprint3/libEmission/add`,
    data,
  });
}

/** 排放源库 - 编辑排放源 */
export function posEmissionSoureLibraryEdit(
  data: EmissionSoureLibraryEditForm,
) {
  return request<{ code: number; data: number }>({
    method: 'post',
    url: `footprint3/libEmission/edit`,
    data,
  });
}

/** 排放源库 - 列表详情 */
export function getEmissionSoureLibraryTableDataDetail(params: { id: number }) {
  return request<AxiosResponse<EmissionSoureLibraryTableData>>({
    method: 'get',
    url: `footprint3/libEmission/info`,
    params,
  });
}
