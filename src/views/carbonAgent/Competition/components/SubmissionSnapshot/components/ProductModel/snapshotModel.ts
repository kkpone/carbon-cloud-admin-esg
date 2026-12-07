import I18N from '@src/lang/I18N';

import {
  ALL_EMISSION,
  QUICK_ACCOUNT_LIFE_CYCLE_LABEL,
} from '@/views/subModules/CarbonFootprintModel/constant';

import type { ModelRow, SnapshotAttachment, Transport, Value } from './types';

export type RowKind = 'emission' | 'input' | 'output';
// Frozen JSON may contain either the enum name or its numeric code.
const stageCodes: Record<string, number> = {
  MATERIAL: 0,
  PRODUCT: 1,
  DISTRIBUTION: 2,
  USE: 3,
  WASTE_DISPOSAL: 4,
};
export const stageKey = (stage?: Value) =>
  String(stage == null ? '' : stageCodes[stage] ?? stage);
export const stageLabels: Record<string, string> =
  QUICK_ACCOUNT_LIFE_CYCLE_LABEL;

const f = I18N.carbonFootprint3;
export const transportModes: Record<string, string> = {
  1: f.roadTransport,
  2: f.railwayTransportation,
  3: f.transportAviation,
  4: f.waterwayTransportation,
};

export function snapshotRoutes(
  row: ModelRow,
  kind: RowKind,
  inputLegs?: Transport[],
) {
  if (kind === 'output') return [];
  if (kind === 'input' && inputLegs?.length) return inputLegs;
  if (row.accountEmissionTransportList?.length)
    return row.accountEmissionTransportList;
  if (row.type === ALL_EMISSION.TRANS && row.typeExtra)
    return [{ ...row, ...row.typeExtra }];
  return [];
}

const attachmentTypes: Record<RowKind, string[]> = {
  emission: ['1', 'ACCOUNT_EMISSION'],
  input: ['3', 'ACCOUNT_PROCESS_IN'],
  output: ['2', 'ACCOUNT_PROCESS_PRODUCT'],
};

export function sourceAttachments(
  row: ModelRow,
  kind: RowKind,
  attachments: SnapshotAttachment[] = [],
) {
  const owner = String(row.id);
  const types = attachmentTypes[kind];
  const matching = attachments.filter(
    file =>
      file &&
      file.sourceId != null &&
      String(file.sourceId) === owner &&
      types.includes(String(file.type)),
  );
  // Older snapshots may also store attachments directly on the row.
  const nested = (row.files ?? []).filter(
    file =>
      file &&
      (file.sourceId == null || String(file.sourceId) === owner) &&
      (file.type == null || types.includes(String(file.type))),
  );
  const ids = new Set<string>();
  const urls = new Set<string>();
  return [...matching, ...nested].filter(file => {
    const id = file.id == null ? '' : String(file.id);
    const url = file.url?.trim();
    if (
      Number(file.delFlag) === 1 ||
      (!url && !file.name?.trim()) ||
      (id && ids.has(id)) ||
      (url && urls.has(url))
    )
      return false;
    if (id) ids.add(id);
    if (url) urls.add(url);
    return true;
  });
}
