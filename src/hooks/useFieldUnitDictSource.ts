/*
 * @@description:
 * @Author: hanguoqiang guoqiang@carbonstop.net
 * @Date: 2023-01-05 15:31:45
 * @LastEditors: hanguoqiang guoqiang@carbonstop.net
 * @LastEditTime: 2023-01-11 09:39:02
 */

import { Field } from '@formily/core';
import { request } from '@src/api/request';
import { uniqBy } from 'lodash-es';

type Options = {
  label: string;
  value: string | number;
  user?: number;
  [key: string]: any;
}[];

export type Dicts = {
  label: string;
  value: string;
  dictLabel: string;
  dictValue: string;
  sourceType: string;
  dictSort: number;
  id: number;
  sourceName: string;
  dictType: string;
  children?: Dicts[];
  relatedValue?: string;
};

const changeDicts2Options = (
  dicts?: Dicts[],
  changeshow?: { label?: keyof Dicts; value?: keyof Dicts },
): Options | undefined =>
  dicts?.map(d => ({
    ...d,
    label: String(changeshow?.label ? d[changeshow?.label] : d.dictLabel),
    value: String(changeshow?.value ? d[changeshow.value] : d.dictValue),
  }));

const useFieldUnitDictSource = (dictTypes: string) => async (field: Field) => {
  try {
    field.setState({ loading: true });
    const { data } = await request<{
      data: Record<string, Dicts[]>;
      // { factorUnitM: Dicts[]; business: Dicts[] }
    }>({
      url: `/system/enum/listALLByDictTypeBatch`,
      method: 'GET',
      params: { dictTypes },
    });
    const unitDicts = data.data[dictTypes] as Dicts[];

    const unitOptions: Dicts[] = uniqBy(
      unitDicts.map(u => ({
        ...u,
        label: u.sourceName,
        value: u.sourceType,
        sourceType: u.sourceType,
        children: changeDicts2Options(
          unitDicts.filter(d => d.sourceType === u.sourceType),
        ) as Dicts[] | undefined,
      })),
      'value',
    );

    if (dictTypes === 'factorUnitM') {
      localStorage.setItem('FactorUnitDict', JSON.stringify(unitDicts));
      localStorage.setItem(
        'FactorUnitOptionsDict',
        JSON.stringify(unitOptions),
      );
    }
    field.setDataSource(unitOptions);
  } catch (e) {
    field.setState({ loading: false });
  } finally {
    field.setState({ loading: false });
  }
};

export default useFieldUnitDictSource;
