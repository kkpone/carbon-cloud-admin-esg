import { request } from '@api/request';
import I18N from '@src/lang/I18N';
import { checkPermissions } from '@src/utils';

import type {
  ResultRow,
  Config,
  Settings,
  SettingsSaveRequest,
  ConfigSaveRequest,
  RuleConfirmRequest,
  PhaseSaveRequest,
  Score,
  ScoreSaveRequest,
  ReviewDraft,
  DraftFeedback,
  ManualRubric,
  ResultBatch,
  ResultBatchSummary,
  ResultBuildRequest,
  ResultDecisionRequest,
  ReasonMutation,
  CheckinBatch,
  BindingRow,
  BindingReviewRequest,
  Page,
  PageQuery,
  Paper,
  PaperRule,
  PaperSaveRequest,
  PaperRuleRequest,
  Mutation,
  FixedSnapshot,
  CarbonCompany,
  FinalReviewRow,
  FinalReviewDetail,
  FinalScoreSaveRequest,
  FinalAbsenceRequest,
} from './types';

export async function call<T>(url: string, data?: object): Promise<T> {
  const errors: Record<string, string> =
    I18N.carbonCompetition.carbonEntryErrors;
  try {
    const response = await request<{ code: number; msg: string; data: T }>({
      url: `/agentCompetition${url}`,
      method: data ? 'post' : 'get',
      data,
    });
    if (response.data.code !== 200)
      throw new Error(
        errors[response.data.msg] ||
          response.data.msg ||
          I18N.carbonCompetition.failed,
      );
    return response.data.data;
  } catch (error) {
    const failure = error as {
      message?: string;
      data?: { msg?: string };
      response?: { data?: { msg?: string } };
    };
    const key =
      failure?.response?.data?.msg || failure?.data?.msg || failure?.message;
    if (key && errors[key]) throw new Error(errors[key]);
    throw error;
  }
}
export const mutation = (expectedVersion?: number) => ({
  requestId: crypto.randomUUID(),
  expectedVersion,
});
export const statusLabel = (value?: string) => {
  const labels: Record<string, string> = I18N.carbonCompetition.states;
  return value ? labels[value] || value : '—';
};

export const saveCompetitionConfig = (id: string, data: ConfigSaveRequest) =>
  call<Config>(`/${id}/config`, data);
export const confirmCompetitionRules = (id: string, data: RuleConfirmRequest) =>
  call<Config>(`/${id}/rules/confirm`, data);
export const saveCompetitionPhases = (id: string, data: PhaseSaveRequest) =>
  call<Config>(`/${id}/phases`, data);
export const getCompetitionScores = (id: string) =>
  call<Score[]>(`/${id}/scores`);
const batchPageSize = 20;

function legacyBatchPage<T>(rows: T[], pageNum: number): Page<T> {
  const offset = (pageNum - 1) * batchPageSize;
  return {
    rows: rows.slice(offset, offset + batchPageSize),
    total: rows.length,
    pageNum,
    pageSize: batchPageSize,
  };
}

export const getCompetitionResultBatches = async (
  id: string,
  mode: 'result' | 'e',
  pageNum = 1,
): Promise<Page<ResultBatchSummary>> => {
  const data = await call<Page<ResultBatchSummary> | ResultBatch[]>(
    `/${id}/result-batches?pageNum=${pageNum}&pageSize=${batchPageSize}&mode=${mode}`,
  );
  if (!Array.isArray(data)) return data;
  const matching = data.filter(
    batch =>
      !batch.promotionOnly &&
      (mode === 'e' ? !batch.scoreSum : !batch.checkinReview),
  );
  return legacyBatchPage(
    matching.sort((a, b) => b.batchVersion - a.batchVersion),
    pageNum,
  );
};
export const getCompetitionResultBatch = (id: string, batchId: string) =>
  call<ResultBatch>(`/${id}/result-batches/${batchId}`);
export const getCompetitionCheckinBatches = async (
  id: string,
  pageNum = 1,
  activeOnly = false,
): Promise<Page<CheckinBatch>> => {
  const data = await call<Page<CheckinBatch> | CheckinBatch[]>(
    `/${id}/checkin/sync-batches?pageNum=${pageNum}&pageSize=${batchPageSize}&activeOnly=${activeOnly}`,
  );
  if (!Array.isArray(data)) return data;
  const matching = activeOnly
    ? data
        .filter(batch => batch.status === 'ACTIVE')
        .sort((a, b) => (b.sourceAsOf || '').localeCompare(a.sourceAsOf || ''))
    : data;
  return legacyBatchPage(matching, pageNum);
};
export const calculateCompetitionScores = (
  id: string,
  data: ResultBuildRequest,
) => call<Score[]>(`/${id}/scores/auto-calculate`, data);
export const saveCompetitionScore = (
  id: string,
  data: ScoreSaveRequest,
  revisionId?: string,
) =>
  call<Score>(
    `/${id}/scores/${revisionId ? `${revisionId}/revise` : 'draft'}`,
    data,
  );
export const getCompetitionReviewDraft = (id: string, submissionId: string) =>
  call<ReviewDraft>(`/${id}/submissions/${submissionId}`);
export const saveCompetitionDraftFeedback = (
  id: string,
  submissionId: string,
  data: ReasonMutation & { draftVersion: number; rubric: ManualRubric },
) =>
  call<DraftFeedback>(
    `/${id}/submissions/${submissionId}/draft-feedback`,
    data,
  );
export const confirmCompetitionScore = (
  id: string,
  scoreId: string,
  data: ReasonMutation,
) => call<Score>(`/${id}/scores/${scoreId}/confirm`, data);
export function competitionSnapshotPath(
  id: string,
  submissionId: string,
  draftVersion?: number,
) {
  const query = new URLSearchParams({
    view: 'snapshot',
    competitionId: id,
    submissionId,
  });
  if (draftVersion !== undefined)
    query.set('draftVersion', String(draftVersion));
  return `${window.location.pathname}?${query}`;
}
export const getCompetitionSnapshot = (
  id: string,
  submissionId: string,
  draftVersion?: string,
) =>
  call<FixedSnapshot>(
    `/${id}/submissions/${submissionId}/snapshot${
      draftVersion === undefined
        ? ''
        : `?draftVersion=${encodeURIComponent(draftVersion)}`
    }`,
  );
export const buildCompetitionResult = (id: string, data: ResultBuildRequest) =>
  call<ResultBatch>(`/${id}/result-batches`, data);
export const updateCompetitionResult = (
  id: string,
  batchId: string,
  action: 'verify' | 'publish',
  data: ReasonMutation,
) => call<ResultBatch>(`/${id}/result-batches/${batchId}/${action}`, data);
export const decideCompetitionResult = (
  id: string,
  batchId: string,
  data: ResultDecisionRequest,
) => call<ResultBatch>(`/${id}/result-batches/${batchId}/decisions`, data);
export const exportCompetitionResult = (id: string, batchId: string) =>
  call<string>(`/${id}/result-batches/${batchId}/export`);
export const getCompetitionBindings = (id: string, data: PageQuery) =>
  call<Page<BindingRow>>(`/${id}/checkin/bindings/page`, data);
export const syncCompetitionCheckin = (id: string, data: ReasonMutation) =>
  call<CheckinBatch>(`/${id}/checkin/sync`, data);
export const reviewCompetitionBinding = (
  id: string,
  participantId: string,
  data: BindingReviewRequest,
) => call(`/${id}/checkin/bindings/${participantId}/review`, data);
export const getCompetitionPapers = (id: string, data: PageQuery) =>
  call<Page<Paper>>(`/${id}/papers/page`, data);
export const getCompetitionPaperDownload = (
  id: string,
  paperId: string,
  taskCode: string,
) =>
  call<{ url: string }>(
    `/${id}/papers/${paperId}/download?taskCode=${encodeURIComponent(
      taskCode,
    )}`,
  );
export const setCompetitionPaperActive = (
  id: string,
  paperId: string,
  active: boolean,
  data: Mutation,
) =>
  call<Paper>(
    `/${id}/papers/${paperId}/${active ? 'activate' : 'disable'}`,
    data,
  );
export const saveCompetitionPaper = (
  id: string,
  data: PaperSaveRequest,
  paperId?: string,
) => call<Paper>(`/${id}/papers${paperId ? `/${paperId}/draft` : ''}`, data);
export const getCompetitionPaperRule = (id: string, paperId: string) =>
  call<PaperRule>(`/${id}/papers/${paperId}/scoring-rule`);
export const saveCompetitionPaperRule = (
  id: string,
  paperId: string,
  data: PaperRuleRequest,
) => call<PaperRule>(`/${id}/papers/${paperId}/scoring-rule`, data);
export const uploadCompetitionPaper = (id: string, data: FormData) =>
  call<{ fileKey: string }>(`/${id}/papers/files/upload`, data);

export const getCompetitionSettings = () => call<Settings>('/settings');
export const saveCompetitionSettings = (data: SettingsSaveRequest) =>
  call<Settings>('/settings', data);

export const bonusLabel = (rate?: string | number, pending?: string[]) =>
  pending?.length || rate === undefined || rate === null
    ? I18N.carbonCompetition.operations.invalidBonus
    : `+${Number((Number(rate) * 100).toFixed(2))}%`;
export const beijingTime = (value?: string) =>
  value
    ? new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(value))
    : '—';
export const deleteCompetitionPaper = (id: string, paper: Paper) =>
  call<Paper>(`/${id}/papers/${paper.id}/delete`, mutation(paper.version));

export const canCompetition = (permission: string) =>
  !!(
    checkPermissions(`agent:competition:${permission}`, true) ||
    checkPermissions('*:*:*', true)
  );

export const getCompetitionReviewSummary = (id: string) =>
  call<ResultRow[]>(`/${id}/review-summary`);

export const getCompetitionCarbonCompany = (id: string) =>
  call<CarbonCompany>(`/${id}/checkin/company`);
export const getCompetitionCarbonCompanies = (id: string, keyword = '') =>
  call<CarbonCompany[]>(
    `/${id}/checkin/companies?keyword=${encodeURIComponent(keyword)}`,
  );

function withSharedFinalMaterial<T extends FinalReviewRow>(review: T): T {
  const material = review.tasks.find(
    task => task.taskCode === 'O' && task.status === 'SUBMITTED',
  );
  if (!material?.submissionId) return review;

  // 兼容按分项返回提交状态的接口，R、S 的评分均关联已提交的 O 材料。
  return {
    ...review,
    tasks: review.tasks.map(task =>
      task.taskCode === 'R' || task.taskCode === 'S'
        ? {
            ...task,
            status: material.status,
            submissionId: material.submissionId,
          }
        : task,
    ),
  };
}

export const getFinalReviews = async (id: string, data: PageQuery) => {
  const page = await call<Page<FinalReviewRow>>(
    `/${id}/final-reviews/page`,
    data,
  );
  return { ...page, rows: page.rows.map(withSharedFinalMaterial) };
};
export const getFinalReview = (id: string, teamId: string) =>
  call<FinalReviewDetail>(`/${id}/final-reviews/${teamId}`).then(
    withSharedFinalMaterial,
  );
export const getFinalReviewFile = (
  id: string,
  teamId: string,
  taskCode: string,
  fileKey: string,
) =>
  call<{ url: string }>(
    `/${id}/final-reviews/${teamId}/files/download?taskCode=${encodeURIComponent(
      taskCode,
    )}&fileKey=${encodeURIComponent(fileKey)}`,
  );
export const saveFinalScore = (
  id: string,
  teamId: string,
  data: FinalScoreSaveRequest,
  scoreId?: string,
) =>
  call<Score>(
    `/${id}/final-reviews/${teamId}/scores/${
      scoreId ? `${scoreId}/revise` : 'draft'
    }`,
    data,
  );
export const confirmFinalScore = (
  id: string,
  teamId: string,
  scoreId: string,
  data: ReasonMutation,
) =>
  call<Score>(`/${id}/final-reviews/${teamId}/scores/${scoreId}/confirm`, data);
export const saveFinalAbsence = (
  id: string,
  teamId: string,
  data: FinalAbsenceRequest,
) =>
  call<FinalReviewDetail>(`/${id}/final-reviews/${teamId}/absence`, data).then(
    withSharedFinalMaterial,
  );
