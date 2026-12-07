export type Value = string | number;

export type SnapshotAttachment = {
  id?: Value;
  sourceId?: Value;
  type?: Value;
  name?: string;
  url?: string;
  delFlag?: Value | boolean;
};

type Factor = {
  name?: string;
  factor?: Value;
  unit?: string;
  institution?: string;
  countries?: string;
  year?: Value;
};

export type MatchedFactor = {
  matchWay?: Value;
  matchName?: string;
  factor?: Value;
  factorUnit?: string;
  institution?: string;
  year?: Value;
  rate?: Value;
  factorObj?: Factor;
  matchObject?: Factor;
};

export type Transport = MatchedFactor & {
  id?: Value;
  emisionId?: Value;
  transportType?: Value;
  way?: Value;
  amount?: Value;
  unitName?: string;
  distance?: Value;
  distUnitName?: string;
  departureAddress?: string;
  destinationAddress?: string;
  transTotal?: Value;
  emissionTotal?: Value;
  remark?: string;
};

export type ModelRow = MatchedFactor & {
  id: Value;
  name: string;
  stage?: Value;
  type?: number;
  typeName?: string;
  processId?: Value;
  matchTypeId?: Value;
  shareRate?: Value;
  amount?: Value;
  unitName?: string;
  transTotal?: Value;
  emissionTotal?: Value;
  greenhouseGas?: string;
  gwpValue?: Value;
  supplierName?: string;
  remark?: string;
  detailRemark?: string;
  emissionSourceDescription?: string;
  needTrans?: Value;
  files?: SnapshotAttachment[];
  accountEmissionTransportList?: Transport[];
  typeExtra?: Transport;
};

export type ProductContent = {
  account?: {
    accountName?: string;
    emissionTotal?: Value;
    scopeValue?: string;
    stageObjs?: { stage?: Value; stageTotal?: Value }[];
    productName?: string;
    specification?: string;
    amount?: string;
    unitName?: string;
    type?: number;
    purpose?: string;
  };
  product?: {
    productName?: string;
    productDesc?: string;
    specification?: string;
  };
  attachments?: SnapshotAttachment[];
  emissions?: ModelRow[];
  processes?: { id: Value; name?: string; orderNum?: Value }[];
  inputs?: ModelRow[];
  outputs?: ModelRow[];
  transports?: Transport[];
};

export function quantity(value?: Value, unit?: string) {
  if (value == null || value === '') return '—';
  return [value, unit].filter(part => part != null && part !== '').join(' ');
}

export const factorName = (row: MatchedFactor) =>
  row.matchName || row.factorObj?.name || row.matchObject?.name || '—';

export function snapshotFactor(record: MatchedFactor) {
  const { factorObj, matchObject } = record;
  return {
    name: factorName(record),
    value: [record.factor, factorObj?.factor, matchObject?.factor].find(
      value =>
        value != null &&
        String(value).trim() !== '' &&
        Number.isFinite(Number(value)),
    ),
    unit: record.factorUnit || factorObj?.unit || matchObject?.unit,
    source:
      record.institution || factorObj?.institution || matchObject?.institution,
    year: record.year || factorObj?.year || matchObject?.year,
  };
}
