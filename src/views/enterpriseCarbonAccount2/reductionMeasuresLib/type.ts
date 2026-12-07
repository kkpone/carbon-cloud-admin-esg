export type MeasuresType = {
  id: number;
  name: string;
  status: number;
  measureDesc: string;
  type: number;
  feasibility: number;
  paramItem: {
    id: string;
    name: string;
    type: number;
    unit: string[];
  }[];
  reduceResult: {
    scope: string[];
    type: number;
    formula: { value: string; label: string }[];
    formulaString: string;
  }[];
  cost: { value: string; label: string }[];
  costString: string;
  earnings: { value: string; label: string }[];
  earningsString: string;
  useCount: number;
};
