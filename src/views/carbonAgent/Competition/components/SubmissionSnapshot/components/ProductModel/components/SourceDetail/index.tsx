import I18N from '@src/lang/I18N';
import { Button, Collapse, Descriptions, Drawer, Empty } from 'antd';

import { CALC_WAY_LABEL } from '@/views/subModules/CarbonFootprintModel/constant';

import styles from './index.module.less';
import { transportModes } from '../../snapshotModel';
import {
  snapshotFactor,
  quantity,
  type MatchedFactor,
  type ModelRow,
  type SnapshotAttachment,
  type Transport,
} from '../../types';

const fp = I18N.carbonFootprint;
const f = I18N.carbonFootprint3;
const o = I18N.carbonCompetition.operations;
const methods: Record<number, string> = CALC_WAY_LABEL;
const { Item } = Descriptions;

function NotesRow({ text }: { text?: string }) {
  if (!text?.trim()) return null;
  return (
    <Descriptions size='small' column={1} className={styles.notesRow}>
      <Item label={o.notes}>
        <span className={styles.notes}>{text}</span>
      </Item>
    </Descriptions>
  );
}

function attachmentHref(url?: string) {
  if (!url?.trim()) return undefined;
  try {
    const href = new URL(url, document.baseURI);
    return ['https:', 'http:'].includes(href.protocol) ? href.href : undefined;
  } catch {
    return undefined;
  }
}

function FactorDetails({ record }: { record: MatchedFactor }) {
  const factor = snapshotFactor(record);
  const factorTypes: Record<string, string> = {
    '1': I18N.emission.systemFactor,
    FACTOR: I18N.emission.systemFactor,
    '2': I18N.emission.selfBuiltFactor,
    FACTOR_WRITE: I18N.emission.selfBuiltFactor,
  };
  const region = record.factorObj?.countries || record.matchObject?.countries;
  return (
    <div className={styles.factor}>
      <strong>{factor.name}</strong>
      <Descriptions size='small' column={{ xs: 1, sm: 2 }}>
        <Item label={fp.factorValue}>
          {quantity(factor.value, factor.unit)}
        </Item>
        <Item label={o.factorSource}>{factor.source || '—'}</Item>
        <Item label={fp.yearOfPublication}>{factor.year ?? '—'}</Item>
        <Item label={I18N.emission.factorType}>
          {factorTypes[String(record.matchWay)] || '—'}
        </Item>
        {region && <Item label={I18N.emission.publishingRegion}>{region}</Item>}
        <Item label={fp.unitConversionRatio4}>{quantity(record.rate)}</Item>
      </Descriptions>
    </div>
  );
}

function LegDetails({ leg }: { leg: Transport }) {
  const way = Number(leg.way);
  let amountLabel = f.weightOfGoods;
  if (way === 2) amountLabel = fp.loadRatio;
  if (way === 3) amountLabel = fp.energyConsumptionQuantity;
  return (
    <>
      <Descriptions size='small' column={{ xs: 1, sm: 2 }}>
        <Item label={f.typeOfShipping}>
          {transportModes[String(leg.transportType)] ?? '—'}
        </Item>
        <Item label={f.calculationMethod}>{methods[way] || '—'}</Item>
        <Item label={amountLabel}>
          {quantity(leg.amount, way === 2 ? '%' : leg.unitName)}
        </Item>
        <Item label={fp.transportationMileage}>
          {quantity(leg.distance, leg.distUnitName || 'km')}
        </Item>
        {leg.departureAddress && (
          <Item label={I18N.carbonFootPrintLCA.origin}>
            {leg.departureAddress}
          </Item>
        )}
        {leg.destinationAddress && (
          <Item label={I18N.carbonFootPrintLCA.destination}>
            {leg.destinationAddress}
          </Item>
        )}
        <Item label={o.transportEmission}>
          {quantity(leg.transTotal ?? leg.emissionTotal, 'kgCO₂e')}
        </Item>
      </Descriptions>
      <NotesRow text={leg.remark} />
      <h4>{f.transportationFactor}</h4>
      <FactorDetails record={leg} />
    </>
  );
}

export default function SourceDetail({
  row,
  typeName,
  output,
  routes,
  attachments,
  onClose,
}: {
  row: ModelRow;
  typeName?: string;
  output: boolean;
  routes: Transport[];
  attachments: SnapshotAttachment[];
  onClose: () => void;
}) {
  let needTransport = '—';
  if (routes.length || Number(row.needTrans) === 1)
    needTransport = f.transportationIsRequired;
  else if (String(row.needTrans) === '0')
    needTransport = f.noNeedForTransportation;
  const notes = [row.emissionSourceDescription, row.detailRemark, row.remark]
    .filter(Boolean)
    .join('\n');
  return (
    <Drawer
      open
      title={output ? o.processOutputs : f.viewEmissionSources}
      onClose={onClose}
      width='min(680px, 100%)'
      footer={<Button onClick={onClose}>{f.close}</Button>}
    >
      <div className={styles.sections}>
        <section>
          <h3>{fp.basicInformation}</h3>
          <Descriptions size='small' column={{ xs: 1, sm: 2 }}>
            <Item label={fp.name}>{row.name || '—'}</Item>
            <Item label={fp.type}>{typeName || '—'}</Item>
            <Item label={o.activityData}>
              {quantity(row.amount, row.unitName)}
            </Item>
            <Item label={fp.emissionKg}>{quantity(row.emissionTotal)}</Item>
            {row.greenhouseGas && (
              <Item label={o.greenhouseGas}>{row.greenhouseGas}</Item>
            )}
            {row.gwpValue != null && <Item label={o.gwp}>{row.gwpValue}</Item>}
            {row.supplierName && (
              <Item label={o.supplier}>{row.supplierName}</Item>
            )}
          </Descriptions>
          <NotesRow text={notes} />
        </section>
        {attachments.length > 0 && (
          <section>
            <h3>{f.supportingMaterials}</h3>
            <ul className={styles.attachments}>
              {attachments.map((file, index) => {
                const href = attachmentHref(file.url);
                const label =
                  file.name?.trim() || `${f.supportingMaterials} ${index + 1}`;
                return (
                  <li key={file.id ?? file.url ?? index}>
                    {href ? (
                      <a href={href} target='_blank' rel='noopener noreferrer'>
                        {label}
                      </a>
                    ) : (
                      label
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <section>
          <h3>{f.factorInformation}</h3>
          <FactorDetails record={row} />
        </section>
        {!output && (
          <section>
            <h3>{f.transportationInformation}</h3>
            <Descriptions size='small' column={{ xs: 1, sm: 2 }}>
              <Item label={f.doYouNeedToTransportIt}>{needTransport}</Item>
              <Item label={o.transportEmission}>
                {quantity(row.transTotal, 'kgCO₂e')}
              </Item>
            </Descriptions>
            {routes.length > 0 ? (
              <Collapse
                defaultActiveKey={['0']}
                items={routes.map((leg, index) => ({
                  key: String(index),
                  label: [
                    `${f.roadSection} ${index + 1}`,
                    transportModes[String(leg.transportType)],
                    leg.distance != null &&
                      quantity(leg.distance, leg.distUnitName || 'km'),
                  ]
                    .filter(Boolean)
                    .join(' · '),
                  children: <LegDetails leg={leg} />,
                }))}
              />
            ) : (
              String(row.needTrans) !== '0' && (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={f.thereIsCurrentlyNoDataAvailable}
                />
              )
            )}
          </section>
        )}
      </div>
    </Drawer>
  );
}
