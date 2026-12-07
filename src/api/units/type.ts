export interface ResponsePages<Row> {
  total: number;
  rows: Row[];
  code: number;
  msg: string;
  page?: number;
  pageSize?: number;
}

export interface Units {
  unitType: string;
  unitTwo: string;
  unitOne: string;
  id: number;
  unitValue: string | number;
}

export type UnitParams = Omit<Units, 'id'> & { id?: Units['id'] | null };
