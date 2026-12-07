import { request } from '@/api/request';

import { CarbonLabelBackTableData } from '../type';
import {
  CabonLabelApplyForTableData,
  FormApplyApiInfo,
} from '../ApplyFor/type';
import { CarbonLabelAuditInfoList, CarbonLabelAuditTableParams } from './type';
import { VersionDiffInfo } from '../components/CarbonLabelPreview/type';

/** 碳标签 - 审核列表 */
export function getCarbonLabelAuditForTableData(
  params: CarbonLabelAuditTableParams,
) {
  return request<CarbonLabelBackTableData<CabonLabelApplyForTableData>>({
    method: 'get',
    url: '/label/tagApply/list',
    params,
  });
}

/** 审核详情 - 详情 */
export function getCarbonLabelAuditForInfo(params: { id: number }) {
  return request<{ data: FormApplyApiInfo }>({
    method: 'get',
    url: '/label/tagApply/info',
    params,
  });
}

/** 审核详情 - 审核列表 */
export function getCarbonLabelAuditList(params: { applyNum: string }) {
  return request<{ data: CarbonLabelAuditInfoList[] }>({
    method: 'get',
    url: '/label/tagApply/auditRecords',
    params,
  });
}

/** 获取审核版本历史对比信息 - 对比信息 */
export function getCarbonLabelAuditVersionDiff(params: {
  labelId: number;
  version: number;
}) {
  return request<{ data: VersionDiffInfo }>({
    method: 'get',
    url: '/label/tagApply/versionDiff',
    params,
  });
}

/** 碳标签 - 碳标签审核 - 提交审核 */
export function postCarbonLabelAuditStatus(data: {
  id: string;
  status: number;
  comment?: string;
}) {
  return request<{ data: number }>({
    method: 'post',
    url: '/label/tagApply/audit',
    data,
  });
}
