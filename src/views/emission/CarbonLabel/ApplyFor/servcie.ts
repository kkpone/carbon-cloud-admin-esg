import { request } from '@/api/request';
import {
  CabonLabelApplyForTableData,
  CarbonLabelApplyForTableParams,
  FormApplyApiInfo,
  FormApplyForSubApi,
} from './type';
import { CarbonLabelBackTableData } from '../type';
import { VersionDiffInfo } from '../components/CarbonLabelPreview/type';

/** 碳标签 - 碳标签申请 - 撤销 */
export function postCarbonLabelApplyForCancel(data: { id: number }) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/cancel',
    data,
  });
}

/** 碳标签 - 碳标签申请 - 删除 */
export function postCarbonLabelApplyForDelete(data: { id: number }) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/delete',
    data,
  });
}

/** 获取碳标签申请列表 */
export function getCarbonLabelApplyForTableData(
  params: CarbonLabelApplyForTableParams,
) {
  return request<CarbonLabelBackTableData<CabonLabelApplyForTableData>>({
    method: 'get',
    url: '/label/tagProduct/list',
    params,
  });
}

/** 碳标签 - 碳标签申请 - 保存并提交 */
export function postCarbonLabelApplyForFormSub(data: FormApplyForSubApi) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/submitAdd',
    data,
  });
}

/** 碳标签 - 碳标签申请 - 编辑 */
export function postCarbonLabelApplyForFormEdit(data: FormApplyForSubApi) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/submitEdit',
    data,
  });
}

/** 碳标签 - 碳标签申请 - 预览 */
export function postCarbonLabelApplyForFormPreview(data: FormApplyForSubApi) {
  return request<{ data: VersionDiffInfo }>({
    method: 'post',
    url: '/label/tagProduct/preview',
    data,
  });
}

/** 碳标签 - 碳标签申请 - 保存存为草稿 */
export function postCarbonLabelApplyForFormSave(data: FormApplyForSubApi) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/saveAdd',
    data,
  });
}

/** 碳标签 - 碳标签申请 - 保存存为草稿 - 编辑 */
export function postCarbonLabelApplyForFormSaveEdit(data: FormApplyForSubApi) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagProduct/saveEdit',
    data,
  });
}

/** 获取碳标签数据 - 详情 */
export function getCarbonLabelApplyForInfo(params: { id: number }) {
  return request<{ data: FormApplyApiInfo }>({
    method: 'get',
    url: '/label/tagProduct/info',
    params,
  });
}
