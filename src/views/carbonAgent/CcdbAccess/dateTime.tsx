import moment from 'moment';

type TimeValue = string | number | null | undefined;

/** CCDB 无时区的业务时间按北京时间展示；带时区的时间先转换为北京时间。 */
export function formatCcdbTime(value: TimeValue, dateOnly = false): string {
  if (value === null || value === undefined || value === '') return '—';

  const raw = typeof value === 'string' ? value.trim() : value;
  const time =
    typeof raw === 'number'
      ? moment(raw)
      : moment.parseZone(raw, moment.ISO_8601, true);
  if (!time.isValid()) return '—';

  const hasTimezone =
    typeof raw === 'number' || /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  return time
    .utcOffset(480, !hasTimezone)
    .format(dateOnly ? 'YYYY-MM-DD' : 'YYYY-MM-DD HH:mm:ss');
}

export function renderCcdbTime(value: TimeValue, dateOnly = false) {
  const text = formatCcdbTime(value, dateOnly);
  return (
    <span
      style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
      title={text === '—' ? undefined : `${text}（北京时间）`}
    >
      {text}
    </span>
  );
}
