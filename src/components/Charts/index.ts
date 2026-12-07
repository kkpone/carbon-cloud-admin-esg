// Import the same plot implementations used by @ant-design/charts without
// traversing its unrelated flowchart, graph and map packages during builds.
export { default as Line } from '@ant-design/plots/es/components/line';
export type { LineConfig } from '@ant-design/plots/es/components/line';
export { default as Column } from '@ant-design/plots/es/components/column';
export type { ColumnConfig } from '@ant-design/plots/es/components/column';
