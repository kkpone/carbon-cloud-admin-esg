import I18N from '@src/lang/I18N';
import BigNumber from 'bignumber.js';

import { stageKey, stageLabels } from './components/ProductModel/snapshotModel';
import type { ModelRow, Value } from './components/ProductModel/types';
import type { SnapshotContent } from './snapshotTypes';

const zero = new BigNumber(0);
const unknown = new BigNumber(NaN);
const decimal = (value?: Value) =>
  value == null || String(value).trim() === '' ? unknown : new BigNumber(value);
const valueOf = (number: BigNumber) =>
  number.isFinite() ? number.toFixed() : undefined;

export function emissionShare(amount?: Value, total?: Value) {
  const percent = decimal(amount).times(100).div(decimal(total));
  return percent.isFinite() ? percent.toFixed(2) : undefined;
}

export function shareText(amount?: Value, total?: Value) {
  const percent = emissionShare(amount, total);
  return percent === undefined ? '—' : `${percent}%`;
}

function firstAmount(...values: (Value | undefined)[]) {
  return values.find(value => decimal(value).isFinite());
}

// A referenced process is already included in its parent's input. Only the root
// enters stage totals. Detail rows in other processes inherit their actual use.
function processAmounts(content: SnapshotContent, frozenTotal?: Value) {
  const inputs = content.inputs ?? [];
  const outputs = content.outputs ?? [];
  const root =
    content.processes?.find(p => Number(p.orderNum) === 1) ??
    content.processes?.[0];
  const rootId = String(root?.id);
  const net = new Map<string, BigNumber>();
  const references = new Map<string, ModelRow[]>();
  const credits = outputs.filter(row => Number(row.type) === 3);
  const entries = [...inputs, ...credits];
  function signedAmount(row: ModelRow, credit: boolean) {
    const amount = decimal(row.emissionTotal);
    return credit ? amount.negated() : amount;
  }
  const creditRows = new Set(credits);
  entries.forEach(row => {
    const key = String(row.processId);
    net.set(
      key,
      (net.get(key) ?? zero).plus(signedAmount(row, creditRows.has(row))),
    );
    if (
      row.matchTypeId != null &&
      ['3', '4', 'PROCESS', 'PROCESS_WRITE'].includes(String(row.matchWay)) &&
      !creditRows.has(row)
    ) {
      const child = String(row.matchTypeId);
      const refs = references.get(child);
      if (refs) refs.push(row);
      else references.set(child, [row]);
    }
  });
  const rootNet = net.get(rootId) ?? unknown;
  const main = outputs.find(
    row => String(row.processId) === rootId && Number(row.type) === 1,
  );
  const total = firstAmount(frozenTotal, main?.emissionTotal);
  const rate = decimal(main?.shareRate);
  const rootWeight = rate.isFinite()
    ? rate.div(100)
    : decimal(total).div(rootNet);
  const weights = new Map<string, BigNumber>([
    [rootId, root ? rootWeight : unknown],
  ]);
  function weight(id: string): BigNumber {
    const cached = weights.get(id);
    if (cached) return cached;
    // Also terminates malformed cycles in historical data.
    weights.set(id, unknown);
    const used = references
      .get(id)
      ?.reduce(
        (sum, row) =>
          sum.plus(
            decimal(row.emissionTotal).times(weight(String(row.processId))),
          ),
        zero,
      );
    const result = (used ?? unknown).div(net.get(id) ?? unknown);
    weights.set(id, result);
    return result;
  }
  const amounts = new Map(
    entries.map(
      row =>
        [
          row,
          signedAmount(row, creditRows.has(row)).times(
            weight(String(row.processId)),
          ),
        ] as const,
    ),
  );
  return {
    rootWeight,
    amounts,
    stageRows: entries.filter(row => root && String(row.processId) === rootId),
    total: firstAmount(total, valueOf(rootNet.times(rootWeight))),
  };
}

export function emissionBreakdown(
  content: SnapshotContent,
  summaryTotal?: Value,
) {
  const { account } = content;
  const frozenTotal = firstAmount(account?.emissionTotal, summaryTotal);
  const rows = content.emissions ?? [];
  const model =
    Number(account?.type) === 1
      ? processAmounts(content, frozenTotal)
      : {
          rootWeight: new BigNumber(1),
          stageRows: rows,
          amounts: new Map(
            rows.map(row => [row, decimal(row.emissionTotal)] as const),
          ),
          total: frozenTotal,
        };
  const grouped = new Map<string, BigNumber>();
  model.stageRows.forEach(row => {
    const key = stageKey(row.stage);
    grouped.set(
      key,
      (grouped.get(key) ?? zero).plus(model.amounts.get(row) ?? unknown),
    );
  });
  const stored = new Map(
    account?.stageObjs?.map(s => [stageKey(s.stage), s.stageTotal]),
  );
  const declared =
    account?.scopeValue
      ?.split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(stageKey) ?? [];
  const stageKeys = Array.from(
    new Set([...declared, ...stored.keys(), ...grouped.keys()]),
  ).sort();
  // A stage in scope with a complete but empty detail list has zero emissions.
  const hasRows =
    Number(account?.type) === 1
      ? Array.isArray(content.inputs) && Boolean(content.processes?.length)
      : Array.isArray(content.emissions);
  const stages = stageKeys.map(key => {
    const sum = grouped.get(key);
    const amount = firstAmount(sum && valueOf(sum), stored.get(key));
    return {
      key,
      name:
        stageLabels[key] ||
        key ||
        I18N.carbonCompetition.operations.unassignedStage,
      amount: amount ?? (!sum && hasRows ? '0' : undefined),
    };
  });
  let { total } = model;
  if (total === undefined && stages.length && account) {
    total = valueOf(
      stages.reduce((sum, stage) => sum.plus(decimal(stage.amount)), zero),
    );
  }
  if (!account && total === undefined && content.computations?.length) {
    total = valueOf(
      content.computations.reduce(
        (sum, c) => sum.plus(decimal(c.totalQuantity)),
        zero,
      ),
    );
  }
  return {
    total,
    stages,
    contributionAmount: (amount: Value) =>
      valueOf(decimal(amount).times(model.rootWeight)),
    sourceAmount: (row: ModelRow) => valueOf(model.amounts.get(row) ?? unknown),
  };
}
export type EmissionBreakdown = ReturnType<typeof emissionBreakdown>;
