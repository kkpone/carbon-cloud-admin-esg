/* eslint-disable @typescript-eslint/no-unused-vars */
/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2023-01-12 14:58:39
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-21 18:15:25
 */
import { Button } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { RouterProps } from 'react-router-dom';

import { FromItemProps } from '@/components/FormUtil/type';
import { RouteMaps } from '@/router';

export const getFormItemFn = ({
  pageType,
  isDetail,
}: {
  pageType: string | null;
  isDetail: boolean;
}): FromItemProps<any>[] => {
  if (!pageType) return [];
  const commItem: FromItemProps<any>[] = [
    {
      label: '提交编号',
      name: 'commitNumber',
      type: 'input',
      rules: false,
      placeholder: '-',
      col: 6,
      props: {
        disabled: true,
      },
    },
    {
      label: '类型',
      name: 'factorIsNew',
      type: 'input',
      col: 6,
      rules: false,
      placeholder: '-',
      props: {
        disabled: true,
      },
    },
    {
      label: '提交人',
      name: 'createBy',
      type: 'input',
      col: 6,
      rules: false,
      placeholder: '-',
      props: {
        disabled: true,
      },
    },
    {
      label: '提交时间',
      name: 'createTime',
      padding: '0',
      col: 6,
      type: 'input',
      rules: false,
      placeholder: '-',
      props: {
        disabled: true,
      },
    },
  ];
  return commItem;
};
/** 弹窗form */
export const getModalFormItemFn = ({
  pageType,
  pageName,
}: {
  pageType: string | null;
  pageName: string;
}): FromItemProps<any>[] => {
  const canPass: FromItemProps<any> = {
    label: `${pageName}意见`,
    name: 'auditType',
    type: 'radio',
    rules: true,
    placeholder: '-',
    col: 24,
    props: {
      options: [
        { label: `${pageName}通过`, value: 1 },
        { label: `${pageName}不通过`, value: 2 },
      ],
    },
  };
  const remark: FromItemProps<any> = {
    label: `${pageName}说明`,
    name: 'auditContent',
    type: 'textArea',
    rules: false,
    placeholder: '请输入审核说明',
    col: 24,
    props: {
      maxLength: 500,
      showCount: true,
      rows: 8,
    },
  };

  const factorLevel: FromItemProps<any> = {
    label: '因子级别',
    name:
      pageType === 'reAudit'
        ? 'sFactorLevel'
        : pageType === 'assess'
        ? 'tFactorLevel'
        : 'fhFactorLevel',
    type: 'select',
    rules: true,
    placeholder: '请选择因子级别',
    col: 24,
    props: {
      options: [
        { label: 'S', value: 'S' },
        { label: 'I', value: 'I' },
        { label: 'R', value: 'R' },
        { label: 'A', value: 'A' },
        { label: 'B', value: 'B' },
        { label: 'C', value: 'C' },
      ],
    },
  };

  if (pageType === 'audit') {
    return [canPass, factorLevel, remark];
  }
  if (pageType === 'reAudit') {
    return [canPass, factorLevel, remark];
  }
  if (pageType === 'assess' || pageType === 'finalAssessment') {
    return [canPass, factorLevel, remark];
  }
  return [];
};
/** 因子列表tableColumns */
export const tableColumns = (
  history: RouterProps['history'],
  pageType: string | null,
  isDetail: boolean,
): ColumnsType<any> => [
  {
    title: '因子名称',
    dataIndex: 'name',
    ellipsis: true,
    width: 150,
    render: text => text || '--',
  },
  {
    title: '适用年份',
    dataIndex: 'applyYear',
    ellipsis: true,
    width: 120,
    sorter: true,
    render: (text: number, record: any) => {
      return (
        <div>{`${record.applyYear} - ${record.applyYearEnd}` || '--'}</div>
      );
    },
  },
  {
    dataIndex: 'description',
    title: '适用场景',
    width: 200,
    ellipsis: true,
    render: text => text || '-',
  },
  {
    title: '因子名称（源语言）',
    dataIndex: 'sourceLanguageName',
    ellipsis: true,
    width: 180,
    render: (text: number) => {
      return <div>{text || '--'}</div>;
    },
  },
  // {
  //   title: '因子数值',
  //   dataIndex: 'cValue',
  //   ellipsis: true,
  //   width: 140,
  //   render: (text, record) =>
  //     text ? text + (record.unit || '').replace(/\/.*/, '') : '',
  // },
  {
    title: '因子单位（分母）',
    dataIndex: 'unit',
    ellipsis: true,
    width: 160,
    render: text =>
      typeof text === 'string' ? `/${text.replace(/.*\//, '')}` : '-',
  },
  {
    dataIndex: 'CO2e',
    title: '二氧化碳当量',
    width: 180,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'CO2',
    title: '二氧化碳（CO₂）',
    width: 180,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'CH4',
    title: '甲烷（CH₄）',
    width: 180,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'CH4CO2e',
    title: '甲烷（CH₄）二氧化碳当量',
    width: 220,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'N2O',
    title: '氧化亚氮（N₂O）',
    width: 180,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'N2OCO2e',
    title: '氧化亚氮（N₂O）二氧化碳当量',
    width: 240,
    render: text => (text ? `${text}` : '-'),
    ellipsis: true,
  },
  {
    dataIndex: 'otherFcValue',
    title: '其他因子数值',
    width: 180,
    render: text => text || '-',
    ellipsis: true,
  },
  {
    dataIndex: 'otherFcUnit',
    title: '其他因子单位',
    width: 180,
    render: text => text || '-',
    ellipsis: true,
  },
  {
    title: '发布机构或出版社',
    dataIndex: 'institution',
    ellipsis: true,
    width: 170,
    render: text => text || '--',
  },
  {
    title: '发布国家/组织',
    dataIndex: 'countries',
    ellipsis: true,
    width: 150,
    render: (text: number) => {
      return <div>{text || '--'}</div>;
    },
  },
  {
    title: '来源文件名称',
    dataIndex: 'source',
    ellipsis: true,
    width: 140,
    render: (text: number) => {
      return <div>{text || '--'}</div>;
    },
  },
  {
    title: '因子ID',
    dataIndex: 'factorSourceId',
    ellipsis: true,
    width: 180,
    render: text => text || '--',
  },
  // {
  //   title: '操作',
  //   dataIndex: 'name',
  //   ellipsis: true,
  //   width: 120,
  //   fixed: 'right',
  //   render: (_: number, record) => {
  //     let path = '';
  //     if (pageType === 'audit') {
  //       if (isDetail) {
  //         path = RouteMaps.auditDetailFactorDetail;
  //       } else {
  //         path = RouteMaps.auditFactorDetail;
  //       }
  //     } else if (pageType === 'reAudit') {
  //       if (isDetail) {
  //         path = RouteMaps.reAuditDetailFactorDetail;
  //       } else {
  //         path = RouteMaps.reAuditOpreationFactorDetail;
  //       }
  //     } else if (pageType === 'assess') {
  //       if (isDetail) {
  //         path = RouteMaps.assessDetailFactorDetail;
  //       } else {
  //         path = RouteMaps.assessOpreationFactorDetail;
  //       }
  //     } else if (pageType === 'finalAssessment') {
  //       if (isDetail) {
  //         path = RouteMaps.finalAssessmentDetailFactorDetail;
  //       } else {
  //         path = RouteMaps.finalAssessmentOpreationFactorDetail;
  //       }
  //     }
  //     return (
  //       <Button
  //         type='link'
  //         onClick={() => {
  //           history?.push(`${path}?id=${record?.id}`);
  //         }}
  //       >
  //         详情
  //       </Button>
  //     );
  //   },
  // },
];
