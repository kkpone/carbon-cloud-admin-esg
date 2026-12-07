import { Field } from '@formily/core';
import { request } from '@src/api/request';

const useFieldFlattenUnitDictSource =
  (dictTypes: string, options?: { key?: string }) => async (field: Field) => {
    try {
      field.setState({ loading: true });
      const { data } = await request<{
        data: { [P: string]: { dictValue: string; dictLabel: string }[] };
      }>({
        url: `/system/enum/listALLByDictTypeBatch`,
        method: 'GET',
        params: { dictTypes },
      });
      const unitDataSource = data?.data[options?.key ?? dictTypes] || [];
      field.setDataSource(
        unitDataSource.map(({ dictValue, dictLabel }) => ({
          value: dictValue,
          label: dictLabel,
        })),
      );
      field.setState({ loading: false });
    } catch (e) {
      field.setState({ loading: false });
      throw e;
    }
  };

export default useFieldFlattenUnitDictSource;
