export const GWPinfo = [
  {
    label: 'IPCC第六次评估报告（IPCC WGI Sixth Assessment Report.IPCC.2021）',
    value: '2',
  },
  {
    label: 'IPCC第五次评估报告（IPCC WGI Fifth Assessment Report.IPCC.2013）',
    value: '1',
  },
  {
    label: 'IPCC第四次评估报告（IPCC WGI Fourth Assessment Report.IPCC.2007）',
    value: '0',
  },
];
export const factorType = [
  { value: '1', label: '国际排放系数' },
  { value: '2', label: '国家排放系数' },
  { value: '3', label: '地区排放系数' },
  { value: '4', label: '制造厂提供系数' },
  { value: '5', label: '制程/设备经验系数' },
  { value: '6', label: '测量/物料平衡系数' },
];
const listToTree = (list: string | any[]) => {
  const map: any = {};
  let node;
  const tree: any = [];
  let i;
  // eslint-disable-next-line no-plusplus
  for (i = 0; i < list.length; i++) {
    // eslint-disable-next-line
    list[i].children = [];
    list[i].key = i;
    map[list[i].catId] = list[i];
  }
  for (i = 0; i < list.length; i += 1) {
    // eslint-disable-next-line
    list[i].key = 1000 + i;
    node = list[i];
    if (node.pCatId !== 0) {
      map[node.pCatId].children?.push(node);
    } else {
      tree?.push(node);
    }
  }
  return tree;
};

// ghg 分类
export const GHGFirstSelect = [
  {
    category: '范围一',
    id: '0',
    catId: 1,
    pCatId: 0,
    commId: 1,
  },
  {
    category: '范围二',
    id: '1',
    catId: 2,
    pCatId: 0,
    commId: 2,
  },
  {
    category: '范围三',
    id: '2',
    catId: 3,
    pCatId: 0,
    commId: 3,
  },
];
// ghg 类别
export const GHGSecondSelect = [
  {
    category: '固定燃烧',
    id: '0',
    catId: 4,
    pCatId: 1,
    pid: '0',
    commId: 4,
  },
  {
    category: '移动燃烧',
    id: '1',
    catId: 5,
    pCatId: 1,
    pid: '0',
    commId: 5,
  },
  {
    category: '工艺过程',
    id: '2',
    catId: 6,
    pCatId: 1,
    pid: '0',
    commId: 6,
  },
  {
    category: '无组织排放',
    id: '3',
    catId: 7,
    pCatId: 1,
    pid: '0',
    commId: 6,
  },
  {
    category: '碳封存',
    id: '4',
    catId: 8,
    pCatId: 1,
    pid: '0',
    commId: 8,
  },
  {
    category: '电力',
    id: '5',
    catId: 9,
    pCatId: 2,
    pid: '1',
    commId: 9,
  },
  {
    category: '蒸汽',
    id: '6',
    catId: 10,
    pCatId: 2,
    pid: '1',
    commId: 10,
  },
  {
    category: '压缩空气',
    id: '7',
    catId: 11,
    pCatId: 2,
    pid: '1',
    commId: 11,
  },
  {
    category: '冷',
    id: '8',
    catId: 12,
    pCatId: 2,
    pid: '1',
    commId: 12,
  },
  {
    category: '热',
    id: '9',
    catId: 18,
    pCatId: 2,
    pid: '1',
    commId: 13,
  },
  {
    category: '类别1：外购商品和服务',
    id: '10',
    catId: 19,
    pCatId: 3,
    pid: '2',
    commId: 14,
  },
  {
    category: '类别2：资本商品',
    id: '11',
    catId: 20,
    pCatId: 3,
    pid: '2',
    commId: 15,
  },
  {
    category: '类别3：燃料和能源相关活动',
    catId: 21,
    pCatId: 3,
    id: '12',
    pid: '2',
    commId: 16,
  },

  {
    category: '类别4：上游运输和配送',
    catId: 22,
    pCatId: 3,
    id: '13',
    pid: '2',
    commId: 17,
  },
  {
    category: '类别5：运营中产生的废弃物',
    catId: 23,
    pCatId: 3,
    id: '14',
    pid: '2',
    commId: 18,
  },
  {
    category: '类别6：商务旅行',
    catId: 24,
    pCatId: 3,
    id: '15',
    pid: '2',
    commId: 19,
  },
  {
    category: '类别7：雇员通勤',
    catId: 25,
    pCatId: 3,
    id: '16',
    pid: '2',
    commId: 20,
  },
  {
    category: '类别8：上游租赁资产',
    catId: 26,
    pCatId: 3,
    id: '17',
    pid: '2',
    commId: 21,
  },
  {
    category: '类别9：售出产品的运输和配送',
    catId: 27,
    pCatId: 3,
    id: '18',
    pid: '2',
    commId: 22,
  },
  {
    category: '类别10：售出产品的加工',
    catId: 28,
    pCatId: 3,
    id: '19',
    pid: '2',
    commId: 23,
  },
  {
    category: '类别11：售出产品的使用',
    catId: 29,
    pCatId: 3,
    id: '20',
    pid: '2',
    commId: 24,
  },
  {
    category: '类别12：处理寿命终止的售出产品',
    catId: 30,
    pCatId: 3,
    id: '21',
    pid: '2',
    commId: 25,
  },
  {
    category: '类别13：下游租赁资产',
    catId: 31,
    pCatId: 3,
    id: '22',
    pid: '2',
    commId: 26,
  },
  {
    category: '类别14：特许经营权',
    catId: 32,
    pCatId: 3,
    id: '23',
    pid: '2',
    commId: 16,
  },
  {
    category: '类别15：投资',
    catId: 33,
    pCatId: 3,
    id: '24',
    pid: '2',
    commId: 28,
  },
];
// iso 分类
export const ISOFirstSelect = [
  {
    category: '直接排放或清除',
    id: '0',
    catId: 1,
    pCatId: 0,
    commId: 1,
  },
  {
    category: '能源间接排放',
    id: '1',
    catId: 2,
    pCatId: 0,
    commId: 2,
  },
  {
    category: '运输间接排放',
    id: '2',
    catId: 3,
    pCatId: 0,
    commId: 3,
  },
  {
    category: '外购产品或服务间接排放',
    id: '3',
    catId: 4,
    pCatId: 0,
    commId: 3,
  },
  {
    category: '供应链下游排放',
    id: '4',
    catId: 5,
    pCatId: 0,
    commId: 3,
  },
  {
    category: '其他间接排放',
    id: '5',
    catId: 6,
    pCatId: 0,
    commId: 3,
  },
];
// iso 类别
export const ISOSecondSelect = [
  {
    category: '固定燃烧',
    pid: '0',
    id: '0',
    catId: 7,
    pCatId: 1,
    commId: 4,
  },
  {
    category: '移动燃烧',
    pid: '0',
    id: '1',
    catId: 8,
    pCatId: 1,
    commId: 5,
  },
  {
    category: '工艺过程',
    pid: '0',
    id: '2',
    catId: 9,
    pCatId: 1,
    commId: 6,
  },
  {
    category: '逸散排放',
    pid: '0',
    id: '3',
    catId: 10,
    pCatId: 1,
    commId: 7,
  },
  {
    category: '土地利用、土地利用改变和林业',
    pid: '0',
    id: '4',
    catId: 11,
    pCatId: 1,
    commId: 8,
  },
  {
    category: '电力',
    pid: '1',
    id: '5',
    catId: 12,
    pCatId: 2,
    commId: 9,
  },
  {
    category: '蒸汽',
    pid: '1',
    id: '6',
    catId: 13,
    pCatId: 2,
    commId: 10,
  },
  {
    category: '压缩空气',
    pid: '1',
    id: '7',
    catId: 14,
    pCatId: 2,
    commId: 11,
  },
  {
    category: '冷',
    pid: '1',
    id: '8',
    catId: 15,
    pCatId: 2,
    commId: 12,
  },
  {
    category: '热',
    pid: '1',
    id: '9',
    catId: 16,
    pCatId: 2,
    commId: 13,
  },
  {
    category: '员工差旅',
    pid: '2',
    id: '10',
    catId: 17,
    pCatId: 3,
    commId: 19,
  },
  {
    category: '员工通勤',
    pid: '2',
    id: '11',
    catId: 18,
    pCatId: 3,
    commId: 20,
  },
  {
    category: '上游运输',
    pid: '2',
    id: '12',
    catId: 19,
    pCatId: 3,
    commId: 17,
  },
  {
    category: '下游运输',
    pid: '2',
    id: '13',
    catId: 20,
    pCatId: 3,
    commId: 22,
  },
  {
    category: '客户拜访',
    pid: '2',
    id: '14',
    catId: 21,
    pCatId: 3,
    commId: 19,
  },
  {
    category: '废物处理',
    pid: '3',
    id: '15',
    catId: 22,
    pCatId: 4,
    commId: 18,
  },
  {
    category: '购买资本品',
    pid: '3',
    id: '16',
    catId: 23,
    pCatId: 4,
    commId: 15,
  },
  {
    category: '采购原材料',
    pid: '3',
    id: '17',
    catId: 24,
    pCatId: 4,
    commId: 14,
  },
  {
    category: '运营租赁资产',
    pid: '3',
    id: '18',
    catId: 25,
    pCatId: 4,
    commId: 21,
  },
  {
    category: '适用其他服务（运维、清洗、邮政等）',
    pid: '3',
    id: '19',
    catId: 26,
    pCatId: 4,
    commId: 14,
  },
  {
    category: '产品使用',
    pid: '4',
    id: '20',
    catId: 27,
    pCatId: 5,
    commId: 24,
  },
  {
    category: '产品加工',
    pid: '4',
    id: '21',
    catId: 28,
    pCatId: 5,
    commId: 23,
  },
  {
    category: '废弃处置',
    pid: '4',
    id: '22',
    catId: 29,
    pCatId: 5,
    commId: 25,
  },
  {
    category: '投资其他资产',
    pid: '4',
    id: '23',
    catId: 30,
    pCatId: 5,
    commId: 28,
  },
  {
    category: '出租资产',
    pid: '4',
    id: '24',
    catId: 31,
    pCatId: 5,
    commId: 26,
  },
  {
    category: '其他',
    pid: '5',
    id: '25',
    catId: 32,
    pCatId: 6,
    commId: 16,
  },
];

// GHG树形分类
export const GHGTree = listToTree([...GHGFirstSelect, ...GHGSecondSelect]);

export const ISOTree = listToTree([...ISOFirstSelect, ...ISOSecondSelect]);
interface IsoGhgCategoryType {
  ghgCategory: null | undefined | string;
  ghgClassify: null | undefined | string;
  isoCategory: null | undefined | string;
  isoClassify: null | undefined | string;
  type: 'ghgCategory' | 'ghgClassify' | 'isoCategory' | 'isoClassify';
}
export const isoGhgCategory = ({
  ghgCategory,
  ghgClassify,
  isoCategory,
  isoClassify,
  type,
}: IsoGhgCategoryType): any[] => {
  let ghgCaId;
  let ghgClId;
  let isoCaId;
  let isoClId;
  switch (type) {
    case 'ghgCategory':
      const ghgCaCommId = GHGFirstSelect.find(
        item => item.id === ghgCategory,
      )?.commId;
      isoCaId = ISOFirstSelect.find(item => item.commId === ghgCaCommId)?.id;
      break;
    case 'ghgClassify':
      const ghgClCommId = GHGSecondSelect.find(
        item => item.id === ghgClassify,
      )?.commId;
      const isoClObj = ISOSecondSelect.find(
        item => item.commId === ghgClCommId,
      );
      isoClId = isoClObj?.id;
      isoCaId = isoClObj?.pid;
      break;
    case 'isoCategory':
      const isoCaCommId = ISOFirstSelect.find(
        item => item.id === isoCategory,
      )?.commId;
      ghgCaId = GHGFirstSelect.find(item => item.commId === isoCaCommId)?.id;
      break;
    case 'isoClassify':
      const isoClCommId = ISOSecondSelect.find(
        item => item.id === isoClassify,
      )?.commId;
      const ghgClObj = GHGSecondSelect.find(
        item => item.commId === isoClCommId,
      );
      ghgClId = ghgClObj?.id;
      ghgCaId = ghgClObj?.pid;
      break;

    default:
      break;
  }
  ghgCategory = ghgCaId || ghgCategory;
  ghgClassify = ghgClId || ghgClassify;
  isoCategory = isoCaId || isoCategory;
  isoClassify = isoClId || isoClassify;
  return [ghgCategory, ghgClassify, isoCategory, isoClassify];
};
