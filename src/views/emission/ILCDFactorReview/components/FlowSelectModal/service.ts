import { request } from '@/api/request';
import { ApiResponse, IPage, CcdbFlowMaster, FlowSelectReq } from '../../type';

/**
 * @description 选择流的列表
 */
export const getILCDFlowSelectList = (params: FlowSelectReq) =>
  request<ApiResponse<IPage<CcdbFlowMaster>>>({
    method: 'GET',
    url: '/ilcdReview/flowxChoicepage',
    params,
  });
