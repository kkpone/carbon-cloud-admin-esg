import { ColumnsType } from 'antd/es/table';

import { FactorModalTabType } from './const';

export const activityData = [
  {
    quality: '好',
    discirbe:
      '量测值：实际量测数值，如电表、水表、领用记录、采购单据等记录的实际使用数值或有依据的分配值。',
    num: 5,
  },
  {
    quality: '较好',
    discirbe:
      '计算值：以某合理方法进行计算的数值，如有记录的数据，经数据有关人士计算和分配后之数值。',
    num: 3,
  },
  {
    quality: '一般',
    discirbe: '理论值/经验值：根据理论推导算出的数值或现场操作经验值。',
    num: 2,
  },
  {
    quality: '差',
    discirbe:
      '参考文献：由其它文献（如学术文献、法规限制值）取得的资料或其他类似工厂评估得到的数值。',
    num: 1,
  },
];

export const factorColumns = (type?: FactorModalTabType): ColumnsType<any> => {
  let data: ColumnsType<any> = [];
  if (type === FactorModalTabType.time)
    data = [
      {
        dataIndex: 'time',
        title: '时间相关性',
      },
    ];
  if (type === FactorModalTabType.position)
    data = [
      {
        dataIndex: 'time',
        title: '地域相关性',
      },
    ];
  if (type === FactorModalTabType.tech)
    data = [
      {
        dataIndex: 'time',
        title: '技术相关性',
      },
    ];
  if (type === FactorModalTabType.data)
    data = [
      {
        dataIndex: 'time',
        title: '数据准确度',
      },
    ];
  if (type === FactorModalTabType.method)
    data = [
      {
        dataIndex: 'time',
        title: '方法学的适合性及一致性',
      },
    ];
  return [
    ...data,
    {
      dataIndex: 'num',
      width: 72,
      title: '分值',
    },
  ];
};

export const factorDatas = (type?: FactorModalTabType) => {
  if (type === FactorModalTabType.time)
    return [
      {
        time: '小于5年',
        num: 5,
      },
      {
        time: '5到10年',
        num: 3,
      },
      {
        time: '10到15年',
        num: 2,
      },
      {
        time: '大于15年（及未知年份）',
        num: 1,
      },
    ];
  if (type === FactorModalTabType.position)
    return [
      {
        time: '完全符合所评估产品生产地点',
        num: 5,
      },
      {
        time: '数据为国家层面的数据',
        num: 3,
      },

      {
        time: '数据为全球平均数据',
        num: 1,
      },
    ];
  if (type === FactorModalTabType.tech)
    return [
      {
        time: '完全符合所评估产品生产技术',
        num: 5,
      },
      {
        time: '行业平均数据',
        num: 3,
      },

      {
        time: '替代数据',
        num: 1,
      },
    ];
  if (type === FactorModalTabType.data)
    return [
      {
        time: '变异性低',
        num: 5,
      },
      {
        time: '变异性未量化，考虑为较低',
        num: 3,
      },

      {
        time: '变异性未量化，考虑为较高',
        num: 2,
      },

      {
        time: '变异性高',
        num: 1,
      },
    ];
  if (type === FactorModalTabType.method)
    return [
      {
        time: 'PAS 2050/补充要求所规定的排放因子',
        num: 5,
      },
      {
        time: '政府/国际政府组织/行业发布的排放因子',
        num: 3,
      },

      {
        time: '公司/其他机构发布的排放因子',
        num: 1,
      },
    ];
  return [];
};
