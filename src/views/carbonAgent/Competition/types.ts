export type FileRef = { fileKey: string; uploadReceipt?: string };
export type Phase = {
  code: string;
  opensAt?: string;
  closesAt?: string;
  questionReleaseAt?: string;
  publishNotBefore?: string;
  enabled: boolean;
  confirmed: boolean;
  version: number;
};
export type Content = {
  groupQrFileKey?: string;
  assistantQrFileKey?: string;
  bannerTitle?: string;
  bannerSubtitle?: string;
  backgroundText?: string;
  goals?: string[];
  publicRuleText?: string;
  awardDescription?: string;
};
export type Overview = {
  publicAssets?: { fileKey: string; url: string; expiresAt: string }[];
  id: string;
  code: string;
  name: string;
  status: string;
  publicContent: Content;
  phases: Phase[];
  registrationAvailable: boolean;
};
export type Participant = {
  id: string;
  realName: string;
  mobile?: string;
  mobileMasked: string;
  role?: string;
  track?: string;
  status: string;
  version: number;
  accountRegistered: boolean;
  activeMember: boolean;
  inviterName?: string;
  successfulInviteCount?: number;
  personalBonusRate?: string;
  personalBonusPendingItems?: string[];
  materials?: MaterialStatus[];
  benefitStatus?: string;
  benefitErrorCode?: string;
};
export type Team = {
  id: string;
  enterpriseName: string;
  creditCode?: string;
  captainName: string;
  licenseFile?: FileRef;
  logoFile?: FileRef;
  qualificationStatus: string;
  registrationStatus: string;
  rejectReason?: string;
  members: Participant[];
  memberCount: number;
  registeredMemberCount: number;
  version: number;
  teamBonusRate?: string;
  teamBonusPendingItems?: string[];
  allowedActions: string[];
};
export type Benefit = {
  status: string;
  pendingItems: string[];
  errorKey?: string;
  startsAt?: string;
  endsAt?: string;
};
export type Me = {
  participant?: Participant;
  team?: Team;
  benefit: Benefit;
  personalBonusRate?: string;
  personalBonusPendingItems: string[];
};
export type Landing = {
  inviterName: string;
  teamName?: string;
  teamId?: string;
  canJoinTeam: boolean;
  registrationOpen: boolean;
  firstTouchReceipt?: string;
};
export type Invite = {
  version: number;
  attributionStatus: string;
  inviterName?: string;
  evidenceCandidates?: {
    evidenceId: string;
    inviterName: string;
    firstOpenedAt: string;
  }[];
  id: string;
  inviteeName?: string;
  mobileMasked?: string;
  personalEligibility: string;
  track?: string;
  registrationStatus?: string;
  recordedAt?: string;
  firstOpenedAt?: string;
};
export type Page<T> = {
  rows: T[];
  total: number;
  pageNum: number;
  pageSize: number;
};
export type Change = {
  action: 'ADD' | 'UPDATE' | 'REMOVE';
  participantId?: string;
  realName?: string;
  mobile?: string;
  reason?: string;
  expectedVersion?: number;
};
export type Mutation = {
  requestId: string;
  expectedVersion?: number;
  firstTouchReceipt?: string;
};
export type Link = {
  inviteUrl: string;
  participantId: string;
  version: number;
};

export type ScorePolicy = {
  enterpriseAlgorithm?: string;
  individualAlgorithm?: string;
  individualProductMax?: number;
  individualEnterpriseMax?: number;
  missingSubmissionPolicy?: string;
  autoOverridePolicy?: string;
};
export type EPolicy = {
  algorithm?: string;
  maximum?: number;
  individualMaximum?: number;
};
export type RankPolicy = {
  enterprisePromotionCount?: number;
  individualWinnerCount?: number;
  tiePolicy?: string;
  unboundPolicy?: string;
  eligibilityPolicy?: string;
};
export type NoticeSchedule = {
  code: string;
  taskCode: string;
  event: string;
  scheduledAt: string;
  expiresAt: string;
  templateCode?: string;
  enabled: boolean;
};
export type Rules = {
  notices?: NoticeSchedule[];
  confirmedGroups?: string[];
  cScore?: ScorePolicy;
  eScore?: EPolicy;
  ranking?: RankPolicy;
  invite: {
    inviteRecordedBefore?: string;
    accountRegisteredBefore?: string;
    postRegistrationInvitePolicy?: string;
  };
  benefit: {
    planCode?: string;
    durationConvention?: string;
    startsAtPolicy?: string;
    pointsValidityDays?: number;
  };
  checkin: {
    teamContributionScope: 'ROSTER_ONLY';
    behaviorWindowStart?: string;
    behaviorWindowEnd?: string;
    syncIntervalMinutes?: number;
    rulesUrl?: string;
  };
};
export type Config = Overview & {
  carbonCompanyId?: string;
  rules: Rules;
  version: number;
  ruleVersion: number;
};

export type BindingRow = {
  participantId: string;
  name: string;
  teamName?: string;
  status: string;
  bindingVersion: number;
  lastError?: string;
};
export type CheckinBatch = {
  id: string;
  batchNo: string;
  status: string;
  sourceAsOf?: string;
  coveredParticipants: number;
  expectedParticipants: number;
  totalPoints: number;
  lastError?: string;
};
export type BossTeam = Team & {
  captainMobile?: string;
  appliedAt?: string;
  productSubmittedCount: number;
  enterpriseSubmittedCount: number;
  ownDataMemberCount?: number;
  precheckStatus: string;
  precheck?: {
    status: string;
    enterpriseName?: string;
    creditCode?: string;
    checkedAt?: string;
    source?: string;
    errorKey?: string;
  };
  applicationRevision: number;
};
export type Notice = {
  id: string;
  noticeType: string;
  recipientMasked: string;
  status: string;
  lastError?: string;
  version: number;
};
export type Audit = {
  id: string;
  action: string;
  actorType: string;
  actorId?: string;
  createTime: string;
};

export type Paper = {
  id: string;
  packageCode: string;
  packageVersion: number;
  trackScope: string;
  productTitle: string;
  productFileKey: string;
  enterpriseTitle: string;
  enterpriseFileKey: string;
  status: string;
  version: number;
  scoringRuleVersion: number;
  scoringRuleStatus: string;
  assignedTeams: number;
  assignmentCount: number;
};
export type ReferenceRule = {
  metric: string;
  unit: string;
  referenceValue: number;
};
export type PaperRule = {
  structureScoring?: boolean;
  paperId: string;
  version: number;
  scoringRuleVersion: number;
  status: string;
  rules?: {
    answerNo?: number;
    productRule?: ReferenceRule;
    enterpriseRule?: ReferenceRule;
  };
};

export type ManualRubric = {
  boundary: number;
  activity: number;
  calculation: number;
  quality: number;
  traceability: number;
};
export type DraftFeedback = {
  version: number;
  score: number;
  rubric: ManualRubric;
  comment: string;
  reviewedAt: string;
};

export type ReviewDraft = {
  id: string;
  version: number;
  status: string;
  dataSource: string;
  summary?: NonNullable<FixedSnapshot['summary']> & {
    scopeOne?: number;
    scopeTwo?: number;
    scopeThree?: number;
  };
  draftFeedback?: DraftFeedback;
};
export type Score = {
  id: string;
  stageCode?: string;
  subjectType: string;
  subjectId: string;
  subjectName?: string;
  metricCode: string;
  submissionId?: string;
  checkinBatchId?: string;
  scoreSource: string;
  score?: number;
  maxScore?: number;
  status: string;
  version: number;
  revision: number;
  commentText?: string;
  calculationSnapshotJson: string;
};
export type ResultRow = {
  id?: string;
  batchId?: string;
  subjectType: string;
  subjectId: string;
  displayName: string;
  teamNameSnapshot?: string;
  productScore?: number;
  enterpriseScore?: number;
  cScore?: number;
  eScore?: number;
  bonusRate?: number;
  totalScore?: number;
  ranking?: number;
  qualified?: number;
  participationStatus?: string;
  exclusionReason?: string;
  registeredMemberCount?: number;
  checkinPoints?: string;
  evidence?: {
    denominator: number;
    joinedDays?: number;
    dailyAverage?: number;
    registeredAt?: string;
    eRank?: number;
    eRankedCount?: number;
    memberIds?: string[];
    eMemberIds?: string[];
    unverifiedCheckinMemberIds?: string[];
  };
};
export type ResultBatch = {
  promotionOnly?: boolean;
  scoreSum?: boolean;
  checkinReview?: boolean;
  id: string;
  batchVersion: number;
  version: number;
  status: string;
  stale: boolean;
  checkinBatchId?: string;
  issues: string[];
  results?: ResultRow[];
  verifiedAt?: string;
  publishedAt?: string;
};
export type ResultBatchSummary = Pick<
  ResultBatch,
  'id' | 'batchVersion' | 'status' | 'publishedAt'
>;
export type FixedSnapshot = {
  snapshotCode: string;
  status: string;
  complete: boolean;
  submitRevision?: number;
  schemaVersion?: number;
  contentHash?: string;
  sourceVersion?: string;
  contentJson?: string;
  summary?: {
    contributions?: Record<string, number>;
    title?: string;
    totalEmission?: number;
    emissionUnit?: string;
    intensity?: number;
    intensityUnit?: string;
    year?: string;
    inputCount?: number;
  };
};

export type PageQuery = { pageNum: number; pageSize: number; keyword?: string };
export type ReasonMutation = Mutation & { reason: string };
export type ConfigSaveRequest = Mutation &
  Pick<
    Config,
    'name' | 'status' | 'carbonCompanyId' | 'publicContent' | 'rules'
  >;
export type RuleConfirmRequest = ReasonMutation & {
  ruleVersion: number;
  groups: string[];
};
export type PhaseSaveRequest = Mutation & {
  phases: (Omit<Phase, 'version' | 'questionReleaseAt' | 'publishNotBefore'> & {
    version?: number;
    questionReleaseAt?: string | null;
    publishNotBefore?: string | null;
  })[];
};
export type ScoreSaveRequest = ReasonMutation & {
  submissionId: string;
  score?: number;
  rubric?: ManualRubric;
  confirmed: boolean;
};
export type ResultBuildRequest = ReasonMutation & {
  checkinBatchId?: string;
  checkinReview?: boolean;
};
export type ResultDecisionRequest = ReasonMutation & {
  subjectType: string;
  subjectId: string;
  decision: string;
  qualified?: boolean;
};
export type BindingReviewRequest = Mutation & {
  conclusion: string;
  evidence: string;
};
export type PaperSaveRequest = Mutation &
  Pick<
    Paper,
    | 'packageCode'
    | 'packageVersion'
    | 'trackScope'
    | 'productTitle'
    | 'productFileKey'
    | 'enterpriseTitle'
    | 'enterpriseFileKey'
  >;
export type PaperRuleRequest = ReasonMutation & {
  rules:
    | { answerNo: number }
    | { productRule: ReferenceRule; enterpriseRule: ReferenceRule };
  confirmed: boolean;
};

export type Settings = {
  enabled: boolean;
  currentCode: string;
  version: number;
};
export type SettingsSaveRequest = Omit<Settings, 'version'> & Mutation;

export type MaterialStatus = {
  draftReviewId?: string;
  draftVersion?: number;
  draftReviewed?: boolean;
  paperId?: string;
  paperCode?: string;
  paperTitle?: string;
  paperVersion?: number;
  taskCode: string;
  status: string;
  dataSource?: string;
  submissionId?: string;
};
export type Summary = {
  enterpriseApplicationCount: number;
  pendingReviewCount: number;
  enterpriseParticipantCount: number;
  individualParticipantCount: number;
  productSubmittedCount: number;
  enterpriseSubmittedCount: number;
  pendingScoreCount: number;
  activeCheckinPeople: number;
  checkinPoints?: number;
  unavailableMetrics: string[];
};

export type CarbonCompany = {
  companyId: string;
  companyName?: string;
  companyNum?: string;
  inviteCode?: string;
  qrCodeUrl?: string;
};

export type FinalMaterialFile = {
  fileKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  sha256?: string;
};

export type FinalTaskState = {
  taskCode: string;
  status: string;
  submissionId?: string;
  submittedAt?: string;
  summaryText?: string;
  files: FinalMaterialFile[];
  maxScore: number;
  score?: Score;
};

export type FinalReviewRow = {
  teamId: string;
  teamName: string;
  preliminaryScore?: number;
  preliminaryRank?: number;
  preliminaryStatus?: string;
  tasks: FinalTaskState[];
  finalScore?: number;
  finalStatus: string;
  grandTotal?: number;
  absent: boolean;
};

export type FinalReviewDetail = FinalReviewRow & {
  absenceReason?: string;
  absenceScoreId?: string;
  absenceVersion?: number;
};

export type FinalScoreSaveRequest = ReasonMutation & {
  teamId: string;
  taskCode: string;
  submissionId: string;
  score: number;
  confirmed: boolean;
};

export type FinalAbsenceRequest = ReasonMutation & {
  teamId: string;
  absent: boolean;
};
