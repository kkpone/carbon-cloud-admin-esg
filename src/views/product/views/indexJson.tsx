/**
 * @file 再生塑料 模型管理 新建模型 表单数据
 */
import { Checkbox, Select, Tree } from 'antd';
import { modulequeryByPage, queryByPage } from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import { DefaultProcessModel } from '@/api/saas/plastic/type';

const { Option } = Select;

export const MsgList = (
  Industry: any[],
  selectDetail: { show: boolean; list: any[] },
  selectModel: { show: boolean; list: any[]; treeDatas: any[] },
  checkTree: (e: any) => void,
  hasProcesseslist: any[],
) => {
  selectModel.treeDatas.sort((a, b) => {
    return a.ordernum > b.ordernum ? 1 : -1;
  });
  selectModel.treeDatas.forEach((item: any) => {
    if (item.children.length > 0) {
      item.children.sort((a: any, b: any) => {
        return a.ordernum > b.ordernum ? 1 : -1;
      });
    }
  });
  return [
    {
      name: '分类名称：',
      type: 'select',
      label: 'industryId',
      status: '',
      rules: [{ required: true, message: '请选择分类名称' }],
      list: [],
      renders: (
        <Select style={{ width: '200px' }}>
          {Industry.length > 0
            ? Industry.map((item: any) => {
                return (
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                  <Option key={item.industryId} value={item.industryId}>
                    {item.industryName}
                  </Option>
                );
              })
            : ''}
        </Select>
      ),
    },
    {
      name: '产品名称：',
      type: 'select',
      status: '',
      label: 'classifyId',
      rules: [{ required: true, message: '请选择产品名称' }],
      list: [],
      renders: (
        <Select disabled={selectDetail.show} style={{ width: '200px' }}>
          {selectDetail.list.length > 0
            ? selectDetail.list.map((item: any) => {
                return (
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                  <Option key={item.classifyId} value={item.classifyId}>
                    {item.classifyName}
                  </Option>
                );
              })
            : ''}
        </Select>
      ),
    },
    {
      name: '适用模块：',
      type: '',
      status: '',
      label: 'hasModuleIds',
      rules: [{ required: true, message: '请选择适用模块' }],
      list: [],
      renders: (
        <Checkbox.Group disabled={selectModel.show} style={{ width: '100%' }}>
          {selectModel.list.length > 0
            ? // eslint-disable-next-line array-callback-return
              selectModel.list.map((item: any) => {
                return (
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                  <Checkbox key={item.moduleId} value={item.moduleId}>
                    {item.moduleName}
                  </Checkbox>
                );
              })
            : '--'}
        </Checkbox.Group>
      ),
    },
    {
      name: 'LCA选择：',
      type: '',
      label: 'hasProcesses',
      status: '',
      list: [],
      rules: [{ required: true, message: '请选择LCA选择' }],
      renders: selectModel.treeDatas.length > 0 && (
        <Tree
          // height={window.innerHeight > 1000 ? 900 : 600}
          checkable
          defaultExpandAll
          defaultCheckedKeys={hasProcesseslist}
          onCheck={e => checkTree(e)}
          treeData={selectModel.treeDatas}
        />
      ),
    },
  ];
};
const filterCode = (data: any[]) => {
  const code = data.filter((item: any) => item.data.code !== 200);
  const type = {
    code: code.length > 0 ? 'info' : 'success',
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    msg: code.length > 0 ? code[0].data.msg : '',
  };
  return type;
};

export const getRest = () => {
  return Promise.all([
    queryByPage({ page: 1, size: 100 }),
    modulequeryByPage({ page: 1, size: 100 }),
  ]).then((res: any) => {
    if (filterCode(res).code === 'info') {
      VerifyUtils.Toast('info', filterCode(res).msg || '未知错误');
      return [];
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return res;
  });
};

// 树状图切割
const filterParents = (
  data: [
    { parentId: string | number; modelId: string | number; children: any[] },
  ],
) => {
  return data.filter((item: any) => item.parentId === 0);
};
function findChildren(parentId: number | null, menuData: any) {
  // eslint-disable-next-line
  return menuData.filter((x: any) => x?.parentId === parentId);
}
export const filterlist = (data: any[], del: string) => {
  // @ts-ignore
  const parents = filterParents(data);
  (function filterData(menuData: any) {
    // eslint-disable-next-line
    menuData.forEach((atem: any) => {
      // eslint-disable-next-line
      const children = findChildren(Number(atem.modelId), data);
      filterData(children);
      // eslint-disable-next-line
      atem.children = findChildren(Number(atem.modelId), data);
      if (del === 'dels') {
        // eslint-disable-next-line
        atem.disabled = atem.children.length > 0;
      }
    });
  })(parents);
  return parents;
};

export const generatorTreeKey = (item: DefaultProcessModel) =>
  `${item.modelId}${item.parentId}`;

export const treeDataSplit = (data: DefaultProcessModel[], del: string) => {
  const newData = data.map(item => ({
    ...item,
    key: generatorTreeKey(item),
    title: item.modelName,
  }));

  return filterlist(newData, del);
};

export const checkFilter = (data: any[], filterList: any) => {
  const arr: any[] = [];
  // eslint-disable-next-line
  const newArr = JSON.parse(JSON.stringify(data)); // 数组是引用类型, 深拷贝一下

  // eslint-disable-next-line
  newArr.map((e: { children: any }) => {
    delete e.children;
  }); // 然后删除属性title
  newArr.sort((a: any, b: any) => {
    return a.ordernum > b.ordernum ? 1 : -1;
  });
  // eslint-disable-next-line
  filterList = filterList.split(',');
  // eslint-disable-next-line
  filterList.forEach((element: string) => {
    // eslint-disable-next-line
    newArr.forEach((item: { modelId: number }) => {
      if (Number(element) === item.modelId) arr.push(item);
    });
  });
  const finallist: any = filterlist(arr, 'dels').sort((a: any, b: any) => {
    return a.ordernum > b.ordernum ? 1 : -1;
  });
  return finallist;
};
