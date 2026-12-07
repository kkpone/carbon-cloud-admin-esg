import styles from './index.module.less';
import { statusLabel } from '../../service';

export default function CompetitionStatus({ value }: { value?: string }) {
  let tone = styles.neutral;
  if (
    [
      'OPEN',
      'APPROVED',
      'MATCH',
      'REGISTERED',
      'CONFIRMED',
      'SUCCESS',
      'SUCCEEDED',
      'BOUND',
      'VALID',
      'PUBLISHED',
      'SUBMITTED',
      'GRANTED',
    ].includes(value || '')
  )
    tone = styles.success;
  if (
    [
      'PENDING_REVIEW',
      'PENDING',
      'PROCESSING',
      'PENDING_REG',
      'PENDING_RULE',
      'UNKNOWN',
      'UNAVAILABLE',
      'NOT_RUN',
      'AMBIGUOUS',
      'PENDING_VERIFICATION',
    ].includes(value || '')
  )
    tone = styles.pending;
  if (
    [
      'REJECTED',
      'FAILED',
      'CONFLICT',
      'IDENTITY_REVIEW_REQUIRED',
      'MISMATCH',
    ].includes(value || '')
  )
    tone = styles.error;
  return (
    <span className={`${styles.status} ${tone}`}>{statusLabel(value)}</span>
  );
}
