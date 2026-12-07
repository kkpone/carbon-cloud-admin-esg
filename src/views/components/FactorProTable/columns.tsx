import { ProColumns } from '@ant-design/pro-components';
import { IsItemCcalculationType } from './type';
import { IsItemCcalculationLabel } from '../FactorAdd/FactorAddTabs/constants';
import TextWidthOverflow from '../byWidth';

/** 因子protable表头属性 */
export const FactorProTable: () => ProColumns<any, 'Paragraph'> &
  {
    show?: boolean;
    fixed?: 'left' | 'right' | undefined;
  }[] = () => {
  return [
    {
      title: '排序',
      dataIndex: 'allIndex',
      hideInSearch: true,
      width: 48,
      show: true,
      fixed: 'left',
    },
    {
      dataIndex: 'sourceName',
      title: '排放源名称',
      width: 140,
      show: true,
      hideInSearch: true,
      // ellipsis: true,
      render: (val: string) => <TextWidthOverflow value={val} width={120} />,
      fixed: 'left',
    },
    {
      dataIndex: 'name',
      title: '因子名称（简体中文）',
      width: 200,
      // ellipsis: true,
      render: (val: string) => <TextWidthOverflow value={val} width={180} />,
      show: true,
    },
    {
      dataIndex: 'description',
      title: '适用场景',
      width: 180,
      show: true,
      // ellipsis: true,
      render: (val: string) => <TextWidthOverflow value={val} width={160} />,
    },
    {
      dataIndex: 'sourceType',
      title: '是否为项目计算值',
      width: 150,
      show: true,
      render: (val: IsItemCcalculationType) => {
        // 选择来源形式 1-项目计算值 / 2-其他机构或出版社(选择来源) / 3自建来源
        return IsItemCcalculationLabel[val];
      },
    },
    {
      dataIndex: 'unit',
      title: '因子单位（分母）',
      width: 140,
      show: true,
    },
    {
      dataIndex: 'co2eValue',
      title: '二氧化碳当量',
      width: 150,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'institution',
      title: '发布机构或出版社',
      width: 200,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'source',
      title: '来源文件名称',
      width: 200,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'relationFactorId',
      title: '关联因子id',
      width: 120,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'sourceLanguageName',
      title: '名称（源语言）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'specification',
      title: '规格型号',
      width: 150,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'co2Value',
      title: '二氧化碳（CO₂）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'ch4Value',
      title: '甲烷（CH₄）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'ch4co2eValue',
      title: '甲烷（CH₄）二氧化碳当量',
      width: 200,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'n2oValue',
      title: '氧化亚氮（N₂O）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'n2oco2eValue',
      title: '氧化亚氮（N₂O）二氧化碳当量',
      width: 200,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'otherFcValue',
      title: '其他因子数值',
      width: 120,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'otherFcUnit',
      title: '其他因子单位',
      width: 100,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'startEndPage',
      title: '起止页码',
      width: 100,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'year',
      title: '发布年份',
      width: 100,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'sourceId',
      title: '来源ID',
      width: 120,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
  ];
};
