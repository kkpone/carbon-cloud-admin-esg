export type SearchParams = {
  timeType: number;
  timeRange?: string[];
  likeStatusList?: number[];
  searchAccount?: string;
};

export type Statistics = {
  accountNum?: number;
  questionNum?: number;
  likeNum?: number;
  likeRate?: string;
  dislikeNum?: number;
  dislikeRate?: string;
};
