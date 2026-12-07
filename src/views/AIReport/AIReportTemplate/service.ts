import { request } from '@/api/request';

export const getReportTemplate = (params: { id: string }) => {
  return request<{ data: { content: string } }>({
    method: 'get',
    url: '/cdp/model/info',
    params,
  });
};

export const saveReportTemplate = (data: { id: string; content: string }) => {
  return request({
    method: 'post',
    url: '/cdp/model/save/content',
    data,
  });
};

export const getCDPDicts = () => {
  return request<{
    data: {
      cdp_industry: { dictValue: string; dictLabel: string }[];
      cdp_other_content: { dictValue: string; dictLabel: string }[];
      cdp_business: { dictValue: string; dictLabel: string }[];
    };
  }>({
    method: 'get',
    url: '/system/enum/listALLByDictTypeBatch',
    params: {
      dictTypes: 'cdp_industry,cdp_other_content,cdp_business',
    },
  });
};
