import { useQuery } from '@tanstack/react-query';
import { useRequest } from 'ahooks';

import { request } from '@/api/request';
import { listALLByDictTypeBatchUsingGET1CDictEnumControllerApi } from '@/sdks/java/v3';
import {
  apiListALLByDictTypeData,
  apiGetUnitDefault,
  apiGetCountriesDefault,
  apiGetCountries,
} from '@/views/emission/service';
import { apiSystemTypeMenuList } from '@/views/newDict/service';

export const useFactorUnitM = () => {
  const { data: factorUnitMData = [] } = useQuery({
    queryKey: ['factorUnitM'],
    queryFn: () =>
      apiListALLByDictTypeData({
        dictType: 'factorUnitM',
      }).then(({ data }) => data.data),
    /** 缓存时间为5分钟 */
    cacheTime: 1000 * 60 * 5,
  });
  const { data: factorUnitDefault } = useRequest(apiGetUnitDefault);

  const defaultFactorUnitM = factorUnitDefault?.data?.data?.factorUnitM || [];

  const factorUnit = [
    {
      dictLabel: '常用',
      dictType: 'dictType',
      enumList: defaultFactorUnitM,
    },
  ];
  return factorUnit.concat(factorUnitMData);
};

export const useCounties = () => {
  const { data: countriesDefault } = useRequest(apiGetCountriesDefault);
  const { data: countriesData } = useRequest(apiGetCountries);
  const defaultCountriesData =
    countriesDefault?.data?.data?.reportCountries || [];

  const countries =
    countriesData?.data?.data?.contryList?.map(item => ({
      dictLabel: item.groupName,
      dictValue: item.groupName,
      enumList: item.data,
    })) || [];
  const factorUnit = [
    {
      dictLabel: '常用',
      dictType: 'dictType',
      enumList: defaultCountriesData,
    },
  ];
  return factorUnit.concat(countries);
};

export const useScope = () => {
  const { data = [] } = useQuery({
    queryKey: ['scopeDict'],
    queryFn: () =>
      request<{
        data: {
          value: string;
          name: string;
          classifyList: { value: string; name: string }[];
        }[];
      }>({
        url: 'enterprise/reduce/measure/category/list',
      }).then(resp => {
        return resp.data.data;
      }),
    cacheTime: 1000 * 60 * 5,
  });

  return data;
};

type DictTypeResult = {
  source_project: { dictLabel: string; dictValue: string }[];
};

export const useSourceProjectOptions = () => {
  const { data: result } = useQuery({
    queryKey: ['sourceProjectOption'],
    queryFn: () =>
      listALLByDictTypeBatchUsingGET1CDictEnumControllerApi(
        'source_project',
      ).then(({ data }) => data.data),
    /** 缓存时间为5分钟 */
    cacheTime: 1000 * 60 * 5,
  });
  const sourceProjectOption = (result as DictTypeResult)?.source_project || [];
  return sourceProjectOption;
};

export interface MenuListTYpe {
  dictType: string | null;
  dictLabel?: string | null;
  dictValue?: string | null;
  sourceType?: string | null;
}

interface Page {
  pageSize?: string | number;
  pageNum?: string | number;
}
// 获取字典枚举
export const useDictEnum = (param: MenuListTYpe & Page) => {
  const { data = [] } = useQuery({
    queryKey: [JSON.stringify(param)],
    queryFn: () =>
      apiSystemTypeMenuList({ pageNum: 1, pageSize: 20, ...param }).then(
        ({ data }) => data.rows,
      ),
    /** 缓存时间为5分钟 */
    cacheTime: 1000 * 60 * 5,
  });
  return data;
};
