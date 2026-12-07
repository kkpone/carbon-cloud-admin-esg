import type { ProductContent } from './components/ProductModel/types';

export type Key = string | number;
export type Computation = {
  computationId: Key;
  name: string;
  cYear?: string;
  period?: string;
  emissionScopeOne?: string;
  emissionScopeTwo?: string;
  emissionScopeThree?: string;
  totalQuantity?: string;
};
export type Source = {
  id?: Key;
  sourceId: Key;
  categoryId?: Key;
  name: string;
  facility?: string;
  ghgClassify?: string;
  ghgCategory?: string;
  isoClassify?: string;
  isoCategory?: string;
  activityData?: string;
  activityUnit?: string;
  activityDept?: string;
  activityCategory?: string;
  factorName?: string;
  factorSource?: string;
  factorType?: string;
  emissionQuantity?: string;
  remark?: string;
  descr?: string;
  grouping?: string;
  computationPeriod?: string;
};
export type FactorGas = {
  sourceId?: Key;
  greenhouseGasesType?: string;
  greenhouseGases?: string;
  factorValue?: string;
  factorUnit?: string;
  factorUnitM?: string;
  factorSource?: number;
  type?: string;
};
type Category = {
  sourceCategoryId: Key;
  parentId?: Key;
  name: string;
};
export type SnapshotContent = ProductContent & {
  computations?: Computation[];
  sources?: Source[];
  categories?: Category[];
  gases?: FactorGas[];
  referencedModels?: SnapshotContent[];
  referencedSnapshots?: { account?: { accountName?: string } }[];
};
