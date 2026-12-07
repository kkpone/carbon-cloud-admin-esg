import type { Field } from '@formily/core';
import { action } from '@formily/reactive';

type DataSourceItem = { label: string; value: string };

export const useAsyncDataSource =
  (service: (p: Field) => Promise<DataSourceItem[]>) => (field: Field) => {
    field.setState({ loading: true });
    service(field).then(
      action.bound?.((data: DataSourceItem[]) => {
        field.setDataSource(data);
        field.setState({ loading: false });
      }),
    );
  };
