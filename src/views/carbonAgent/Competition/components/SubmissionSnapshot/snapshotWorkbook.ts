import I18N from '@src/lang/I18N';
import writeXlsxFile, {
  type CellObject,
  type Sheet,
} from 'write-excel-file/browser';

import { CALC_WAY_LABEL } from '@/views/subModules/CarbonFootprintModel/constant';

import {
  snapshotRoutes,
  stageKey,
  stageLabels,
  transportModes,
  type RowKind,
} from './components/ProductModel/snapshotModel';
import {
  snapshotFactor,
  type MatchedFactor,
  type ModelRow,
  type Transport,
  type Value,
} from './components/ProductModel/types';
import {
  emissionBreakdown,
  emissionShare,
  type EmissionBreakdown,
} from './emissionBreakdown';
import type { SnapshotContent } from './snapshotTypes';
import type { FixedSnapshot } from '../../types';

const t = I18N.carbonCompetition;
const o = t.operations;
const fp = I18N.carbonFootprint;
const f = I18N.carbonFootprint3;
type Cells = (Value | CellObject | undefined)[];
function shareCell(amount?: Value, total?: Value): CellObject | undefined {
  const percent = emissionShare(amount, total);
  return percent === undefined
    ? undefined
    : { value: Number(percent) / 100, format: '0.00%' };
}
type Worksheet = Sheet<Blob>;

// Excel stores up to 15 significant digits. Keep more precise decimals as text.
function numeric(value?: Value) {
  if (
    typeof value !== 'string' ||
    !/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(value)
  )
    return value;
  const digits = value
    .split(/[eE]/)[0]
    .replace(/[-.]/g, '')
    .replace(/^0+|0+$/g, '');
  const number = Number(value);
  return digits.length <= 15 &&
    Number.isFinite(number) &&
    (number !== 0 || !digits)
    ? number
    : value;
}

function sheet(name: string, headers: string[], rows: Cells[]): Worksheet {
  return {
    sheet: name.replace(/[\\/?*:[\]]/g, ' ').slice(0, 31),
    stickyRowsCount: 1,
    columns: headers.map((_, index) => ({ width: index === 0 ? 34 : 24 })),
    data: [
      headers.map(value => ({
        value,
        fontWeight: 'bold',
        backgroundColor: '#E0EFE9',
        textColor: '#164334',
      })),
      ...rows.map(row =>
        row.map(cell =>
          typeof cell === 'string' && cell.length > 32767
            ? `${cell.slice(0, 32000)}…`
            : cell,
        ),
      ),
    ],
  };
}

const factorHeaders = [
  o.factorName,
  fp.factorValue,
  o.factorUnit,
  o.factorSource,
  fp.yearOfPublication,
];
function factorCells(record: MatchedFactor): Cells {
  const { name, value, unit, source, year } = snapshotFactor(record);
  return [name, numeric(value), unit, source, year];
}

function productSheets(content: SnapshotContent, breakdown: EmissionBreakdown) {
  const sheets: Worksheet[] = [];
  const routes: Cells[] = [];
  const processes = new Map(
    content.processes?.map(p => [String(p.id), p.name]),
  );
  const inputLegs = new Map<string, Transport[]>();
  content.transports?.forEach(leg => {
    const id = String(leg.emisionId);
    const legs = inputLegs.get(id);
    if (legs) legs.push(leg);
    else inputLegs.set(id, [leg]);
  });
  const methods: Record<number, string> = CALC_WAY_LABEL;
  function modelSheet(name: string, kind: RowKind, rows?: ModelRow[]) {
    if (!rows?.length) return;
    const location = kind === 'emission' ? fp.lifeCycleStage : o.process;
    const data = rows.map(row => {
      const parent =
        kind === 'emission'
          ? stageLabels[stageKey(row.stage)] || row.stage
          : processes.get(String(row.processId));
      snapshotRoutes(row, kind, inputLegs.get(String(row.id))).forEach(
        (leg, index) => {
          routes.push([
            row.name,
            String(row.id),
            index + 1,
            transportModes[String(leg.transportType)],
            methods[Number(leg.way)],
            numeric(leg.amount),
            Number(leg.way) === 2 ? '%' : leg.unitName,
            numeric(leg.distance),
            leg.distUnitName || 'km',
            leg.departureAddress,
            leg.destinationAddress,
            ...factorCells(leg),
            numeric(leg.transTotal ?? leg.emissionTotal),
          ]);
        },
      );
      return [
        row.name,
        String(row.id),
        parent,
        numeric(row.amount),
        row.unitName,
        ...factorCells(row),
        numeric(row.transTotal),
        numeric(row.emissionTotal),
        ...(kind === 'input' ? [numeric(breakdown.sourceAmount(row))] : []),
        ...(kind === 'output'
          ? []
          : [shareCell(breakdown.sourceAmount(row), breakdown.total)]),
      ];
    });
    sheets.push(
      sheet(
        name,
        [
          o.itemName,
          'ID',
          location,
          o.activityData,
          t.unit,
          ...factorHeaders,
          f.transportationEmissionsK,
          fp.emissionKg,
          ...(kind === 'input' ? [o.allocatedEmission] : []),
          ...(kind === 'output' ? [] : [o.accountEmissionShare]),
        ],
        data,
      ),
    );
  }
  modelSheet(o.emissionDetails, 'emission', content.emissions);
  modelSheet(o.processInputs, 'input', content.inputs);
  modelSheet(o.processOutputs, 'output', content.outputs);
  if (routes.length)
    sheets.push(
      sheet(
        f.transportationInformation,
        [
          f.emissionSourceName,
          'ID',
          f.roadSection,
          f.typeOfShipping,
          f.calculationMethod,
          o.activityData,
          t.unit,
          fp.transportationMileage,
          t.unit,
          I18N.carbonFootPrintLCA.origin,
          I18N.carbonFootPrintLCA.destination,
          ...factorHeaders,
          f.transportationEmissionsK,
        ],
        routes,
      ),
    );
  return sheets;
}

function enterpriseSheets(content: SnapshotContent, total?: Value) {
  const sheets: Worksheet[] = [];
  const categories = new Map(
    content.categories?.map(c => [String(c.sourceCategoryId), c.name]),
  );
  const sources = new Map(
    content.sources?.map(s => [String(s.id ?? s.sourceId), s.name]),
  );
  if (content.computations?.length)
    sheets.push(
      sheet(
        o.computationScope,
        [
          o.itemName,
          o.year,
          o.scopeOne,
          o.scopeTwo,
          o.scopeThree,
          o.totalEmission,
        ],
        content.computations.map(c => [
          c.name,
          c.cYear,
          numeric(c.emissionScopeOne),
          numeric(c.emissionScopeTwo),
          numeric(c.emissionScopeThree),
          numeric(c.totalQuantity),
        ]),
      ),
    );
  if (content.sources?.length)
    sheets.push(
      sheet(
        fp.emissionSources,
        [
          o.itemName,
          o.sourceCategory,
          o.facility,
          o.activityData,
          t.unit,
          o.factorName,
          o.factorSource,
          o.totalEmission,
          o.accountEmissionShare,
        ],
        content.sources.map(s => [
          s.name,
          categories.get(String(s.categoryId)),
          s.facility,
          numeric(s.activityData),
          s.activityUnit,
          s.factorName,
          s.factorSource,
          numeric(s.emissionQuantity),
          shareCell(s.emissionQuantity, total),
        ]),
      ),
    );
  const factorSources: Record<number, string> = {
    1: o.factorLibrary,
    2: o.orgFactor,
  };
  if (content.gases?.length)
    sheets.push(
      sheet(
        o.factorDetails,
        [
          f.emissionSourceName,
          o.greenhouseGas,
          fp.factorValue,
          o.factorUnit,
          o.factorUnitM,
          o.factorSource,
        ],
        content.gases.map(g => [
          sources.get(String(g.sourceId)),
          g.greenhouseGases || g.greenhouseGasesType,
          numeric(g.factorValue),
          g.factorUnit,
          g.factorUnitM,
          factorSources[Number(g.factorSource)] ?? g.factorSource,
        ]),
      ),
    );
  return sheets;
}

// Preserve the original JSON, including large IDs, dependencies and attachments.
// Split below Excel's 32,767-character cell limit, keeping surrogate pairs together.
function rawRows(field: string, json?: string): Cells[] {
  const rows: Cells[] = [];
  if (json == null) return rows;
  let start = 0;
  while (start < json.length) {
    let end = Math.min(start + 30000, json.length);
    if (end < json.length && /[\uD800-\uDBFF]/.test(json.charAt(end - 1)))
      end -= 1;
    rows.push([field, rows.length + 1, json.slice(start, end)]);
    start = end;
  }
  return rows;
}

export function buildSnapshotWorkbook(
  snapshot: FixedSnapshot,
  content: SnapshotContent,
) {
  const { contentJson, ...metadata } = snapshot;
  const s = snapshot.summary;
  const breakdown = emissionBreakdown(content, s?.totalEmission);
  const emissionUnit =
    s?.emissionUnit || (content.account ? 'kgCO₂e' : 'tCO₂e');
  const sheets = [
    sheet(
      o.finalSummary,
      [o.snapshotField, o.snapshotContent, t.unit],
      [
        [
          o.itemName,
          s?.title ||
            content.product?.productName ||
            content.account?.accountName,
        ],
        [o.snapshotCode, snapshot.snapshotCode],
        [o.submitRevision, snapshot.submitRevision],
        [t.status, snapshot.complete ? o.snapshotReady : t.pending],
        [o.year, s?.year],
        [o.accountEmissionTotal, numeric(breakdown.total), emissionUnit],
        [o.intensity, numeric(s?.intensity), s?.intensityUnit],
        [o.inputCount, s?.inputCount],
      ],
    ),
    ...(content.account
      ? [
          sheet(
            o.stageEmissionSummary,
            [fp.lifeCycleStage, fp.emissionKg, o.accountEmissionShare],
            breakdown.stages.map(stage => [
              stage.name,
              numeric(stage.amount),
              shareCell(stage.amount, breakdown.total),
            ]),
          ),
        ]
      : []),
    ...productSheets(content, breakdown),
    ...enterpriseSheets(content, breakdown.total),
  ];
  if (s?.contributions && Object.keys(s.contributions).length)
    sheets.push(
      sheet(
        f.carbonFootprintResults,
        [
          o.itemName,
          o.totalEmission,
          t.unit,
          ...(content.account?.type === 1 ? [o.allocatedEmission] : []),
          o.accountEmissionShare,
        ],
        Object.entries(s.contributions).map(([name, amount]) => [
          name,
          amount,
          emissionUnit,
          ...(content.account?.type === 1
            ? [numeric(breakdown.contributionAmount(amount))]
            : []),
          shareCell(breakdown.contributionAmount(amount), breakdown.total),
        ]),
      ),
    );
  sheets.push(
    sheet(
      o.snapshotRaw,
      [o.snapshotField, o.snapshotPart, o.snapshotContent],
      [
        ...rawRows(
          'metadata',
          JSON.stringify({ ...metadata, exportedAt: new Date().toISOString() }),
        ),
        ...rawRows('contentJson', contentJson),
      ],
    ),
  );
  return writeXlsxFile(sheets, {
    features: [
      {
        files: {
          transform: {
            'xl/worksheets/sheet{id}.xml': {
              transform: (xml, _, { sheetIndex }) => {
                const { data } = sheets[sheetIndex];
                const lastColumn = String.fromCharCode(64 + data[0].length);
                return xml.replace(
                  '</sheetData>',
                  `</sheetData><autoFilter ref="A1:${lastColumn}${data.length}"/>`,
                );
              },
            },
          },
        },
      },
    ],
  });
}
