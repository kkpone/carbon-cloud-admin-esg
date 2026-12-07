export const TIME_TYPE = {
  ONE_WEEK: 4,
  ONE_MONTH: 2,
  THREE_MONTH: 1,
  HALF_YEAR: 3,
  CUSTOM: 5,
} as const;

export const TIME_TYPE_LABEL = {
  [TIME_TYPE.ONE_WEEK]: '近1周',
  [TIME_TYPE.ONE_MONTH]: '近1月',
  [TIME_TYPE.THREE_MONTH]: '近3月',
  [TIME_TYPE.HALF_YEAR]: '近半年',
  [TIME_TYPE.CUSTOM]: '自定义',
} as const;

export const QUIZ_SOURCE = {
  MI_APP: 1,
  H5: 2,
  OFFICIAL_WEBSITE: 3,
} as const;

export const QUIZ_SOURCE_LABEL = {
  [QUIZ_SOURCE.MI_APP]: '小程序',
  [QUIZ_SOURCE.H5]: 'H5',
  [QUIZ_SOURCE.OFFICIAL_WEBSITE]: '官网',
} as const;

export const FEEDBACK = {
  UNRELATED: 1,
  INACCURATE: 2,
  LOGICAL_ERROR: 3,
  WRONG_ORIENTATION: 4,
  INFRINGE_OTHERS_RIGHTS: 5,
  HELPLESS: 6,
  POOR_EFFECTIVENESS: 7,
  OTHER: 8,
} as const;

export const FEEDBACK_LABEL = {
  [FEEDBACK.UNRELATED]: '与问题无关',
  [FEEDBACK.INACCURATE]: '回答不准确',
  [FEEDBACK.LOGICAL_ERROR]: '逻辑错误',
  [FEEDBACK.WRONG_ORIENTATION]: '错误价值导向',
  [FEEDBACK.INFRINGE_OTHERS_RIGHTS]: '侵犯他人权益',
  [FEEDBACK.HELPLESS]: '回答无帮助',
  [FEEDBACK.POOR_EFFECTIVENESS]: '时效性差',
  [FEEDBACK.OTHER]: '其他',
} as const;

export const LIKE_STATUS = {
  LIKE: 1,
  DISLIKE: 2,
} as const;

export const LIKE_STATUS_LABEL = {
  [LIKE_STATUS.LIKE]: '点赞',
  [LIKE_STATUS.DISLIKE]: '点踩',
} as const;
