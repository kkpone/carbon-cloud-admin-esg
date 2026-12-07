import { AxiosResponse } from 'axios';
import { request } from '@/api/request';
import {
  BackTableData,
  CreatProjectFactorData,
  FactorTabsGetInfo,
  ProjectFactorListData,
  ProjectFactorListParams,
  SubFactorTabsApiValues,
} from './type';
import { ProjectCreateFileImportParams } from './AddOrDetail/type';
import { CommonImportTableList } from '@/components/ImportFileModal/type';

/** 下载文件 项目预警 */
export function getDownloadWran() {
  return request<{ code: number; msg: string }>({
    method: 'get',
    url: '/system/item/file/download',
  });
}

/** 获取项目因子列表 */
export function getProjectFactorListData(params: ProjectFactorListParams) {
  return request<BackTableData<ProjectFactorListData>>({
    method: 'get',
    url: '/system/item/list',
    params,
  });
}

/** 新增项目因子 - 因子临时列表id */
export function getAddProjectFactorItemTemporaryId() {
  return request<{ data: number }>({
    method: 'get',
    url: '/system/item/create/temporary/id',
  });
}

/** 项目 - 导入项目 */
export function postFileImportProjectFactor(data: {
  file: any;
  submitType?: string;
}) {
  const FD = new FormData();
  FD.append('file', data.file);
  if (data?.submitType) {
    FD.append('submitType', data?.submitType);
  }
  return request<{ code: number; data: { url: string } }>({
    method: 'post',
    url: `/system/item/import/item`,
    data: FD,
  });
}

/** 项目因子库 - 新增项目 */
export function postCreatProjectFactor(data: CreatProjectFactorData) {
  return request<{ data: number }>({
    method: 'post',
    url: '/system/item/create',
    data,
  });
}

/** 项目因子库 - 编辑项目 */
export function postEditProjectFactor(
  data: CreatProjectFactorData & { id: number },
) {
  return request<{ data: number }>({
    method: 'post',
    url: '/system/item/edit',
    data,
  });
}

/** 项目因子库 - 项目详情 */
export function getProjectFactorInfo(params: { id: number }) {
  return request<{ data: CreatProjectFactorData }>({
    method: 'get',
    url: '/system/item/info',
    params,
  });
}

/** 新增项目因子 - 因子详情 */
export function getCreatProjectCreateFactorInfo(params: { id: number }) {
  return request<{ data: FactorTabsGetInfo }>({
    method: 'get',
    url: '/system/item/factor/info',
    params,
  });
}

/** 项目因子 - 导入的因子列表 */
export function getProjectCreateFileImportlistApi(
  params: ProjectCreateFileImportParams,
) {
  return request<AxiosResponse<CommonImportTableList[]>>({
    method: 'get',
    url: `/system/source/excel/list`,
    params,
  });
}

/** 项目因子 - 导入因子 */
export function postFileImportCreateFactor(data: {
  file: any;
  itemTemporaryId: number;
  submitType?: string;
  itemId?: number;
}) {
  const FD = new FormData();
  FD.append('file', data.file);
  if (data?.submitType) {
    FD.append('submitType', data?.submitType);
  }
  return request<{ code: number; data: { url: string } }>({
    method: 'post',
    url: `/system/item/import/item/factor?itemTemporaryId=${
      data?.itemTemporaryId || ''
    }&itemId=${data?.itemId || ''}`,
    data: FD,
  });
}

/** 项目因子库 - 新建因子 */
export function postCreatProjectCreateFactor(data: SubFactorTabsApiValues) {
  return request<{ data: number }>({
    method: 'post',
    url: '/system/item/create/factor',
    data,
  });
}

/** 项目因子库 - 编辑因子 */
export function postCreatProjectEditFactor(
  data: SubFactorTabsApiValues & { id?: number },
) {
  return request<{ data: number }>({
    method: 'post',
    url: '/system/item/update/factor',
    data,
  });
}
