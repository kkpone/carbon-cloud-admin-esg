/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:27:30
 */
/**
 * @file 分类管理
 * @author lixingchen
 * */

import CommonTable from '@src/components/TableUtil/page/CommonTable';
import {
  Button,
  Dropdown,
  Form,
  FormProps,
  Input,
  Menu,
  Modal,
  Row,
  Select,
  Tree,
  TreeProps,
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import { DataNode } from 'antd/lib/tree';
import { cloneDeep } from 'lodash-es';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import '../style.less';
import CustResizable from '@src/components/Resizable';
import { FormActions } from '@src/components/FormActions';
import FormItemUtil from '@src/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@src/components/FormUtil/util';
import { MenuOutlined, MoreOutlined } from '@ant-design/icons';
import { updateUrls } from '@src/utils';

import { RouteMaps } from '@/router';
import { useIndexColumn } from '@/utils/columns';
import { Toast } from '@/utils/verifty';

import { getAccountTableColumns } from './columns';
import {
  apiCategoryAdd,
  apiCategoryChange,
  apiCategoryEdit,
  apiCategoryList,
  apiCategorySourceList,
  apiModeCategoryList,
  apiModeChange,
  apiModeChangeSort,
  apiModelCategoryDeleted,
} from '../service';

const SupplierDashboardPage = () => {
  const name = decodeURIComponent(
    new URLSearchParams(window.location.search).get('name') || '',
  );
  const customModelId =
    new URLSearchParams(location.search).get('customModelId') || '';

  const classifyType = Number(
    new URLSearchParams(window.location.search).get('classifyType'),
  );

  const [cutVisible, setCutVisible] = useState(false);
  const [currentWidth, setCurrentWidth] = useState(220);
  const history = useHistory();
  sessionStorage.removeItem('emssionInfo');
  const [expandKey, setExpandKey] = useState<any[]>([]);
  const [expandedKey, setExpandedKey] = useState(0);

  const [classify, setClassify] = useState(0); // 0GHG/1ISO/2其他 反显
  const [beforClassify, setBeforClassify] = useState(0); // 0GHG/1ISO/2其他 反显
  const [categoryId, setCategoryId] = useState<number>(0);
  const [categoryList, setCategoryList] = useState<any>([]);
  const [categoryTreeList, setCategoryTreeList] = useState<any>([]);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [sourceCategoryId, setSourceCategoryId] = useState(0);
  const [enterNode, setEnterNode] = useState<any>();
  const [dragStart, setDragStart] = useState<any>();
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState<number[]>();
  const [cahngeCategoryList, setCahngeCategoryList] = useState<any>();

  const [visible, setVisible] = useState<boolean>(false);
  const [form] = Form.useForm();
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });

  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);
  const getDicChangeCateList = (customSourceCategoryId: number, name = '') => {
    apiModeCategoryList({ customSourceCategoryId, name }).then((res: any) => {
      setCahngeCategoryList(
        res.data.data?.map((item: any) => ({
          value: item.customSourceCategoryId,
          label: item.name,
        })),
      );
    });
  };
  // 变更分类
  const changeClaasify = (item: any) => {
    form.setFieldsValue(item);
    getDicChangeCateList(categoryId);
    setVisible(true);
  };

  const refrash = () => {
    const refrashId = categoryId;
    setCategoryId(0);
    setCategoryId(refrashId);
  };
  const tableColumns: ColumnsType<any> = getAccountTableColumns(
    history,
    refrash,
    changeClaasify,
    categoryId,
  );
  const basicsFormProps: FormProps = {
    ...formPropsInit(),
    form,
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const formItems: any = [
    {
      label: '排放源名称',
      name: 'name',
      type: 'input',
      rules: false,
      padding: '0',
      placeholder: '请输入',
      col: 24,
      props: {
        disabled: true,
      },
    },
    {
      label: '选择分类',
      name: 'sourceCategoryId',
      placeholder: '请选择',
      padding: '0',
      type: 'select',
      rules: true,
      col: 24,
      props: {
        showSearch: true,
        filterOption(input: string, option: any) {
          return option.name.includes(input);
        },
        options: cahngeCategoryList,
      },
    },
  ];
  const loop = (
    data: DataNode[],
    key: React.Key,
    callback: (node: any, i: number, data: DataNode[]) => void,
    // eslint-disable-next-line consistent-return
  ) => {
    for (let i = 0; i < data.length; i++) {
      if (data[i].key === key) {
        return callback(data[i], i, data);
      }
      if (data[i].children) {
        loop(data[i].children!, key, callback);
      }
    }
  };
  const onDrop: TreeProps['onDrop'] = info => {
    const dropKey = info.node.key;
    const dragKey = info.dragNode.key;
    const dropItem = categoryList.find(
      (item: { customSourceCategoryId: number }) =>
        item.customSourceCategoryId === dropKey,
    );
    const dragItem = categoryList.find(
      (item: { customSourceCategoryId: number }) =>
        item.customSourceCategoryId === dragKey,
    );

    if (dragStart.clientY > info.event.clientY) {
      // 向上拖拽
      if (enterNode.parentId !== dragItem.parentId) return;
    } else {
      // 向下拖拽
      // eslint-disable-next-line no-lonely-if
      if (dropItem.level !== dragItem.level) return;
    }

    const dropPos = info.node.pos.split('-');
    const dropPosition =
      info.dropPosition - Number(dropPos[dropPos.length - 1]);

    const data = [...categoryTreeList];

    // Find dragObject
    let dragObj: DataNode;
    loop(data, dragKey, (item, index, arr) => {
      arr.splice(index, 1);
      dragObj = item;
    });

    if (!info.dropToGap) {
      // Drop on the content
      loop(data, dropKey, item => {
        item.children = item.children || [];
        // where to insert 示例添加到头部，可以是随意位置
        item.children.unshift(dragObj);
      });
    } else if (
      ((info.node as any).props.children || []).length > 0 && // Has children
      (info.node as any).props.expanded && // Is expanded
      dropPosition === 1 // On the bottom gap
    ) {
      loop(data, dropKey, item => {
        item.children = item.children || [];
        // where to insert 示例添加到头部，可以是随意位置
        item.children.unshift(dragObj);
        // in previous version, we use item.children.push(dragObj) to insert the
        // item to the tail of the children
      });
    } else {
      let ar: DataNode[] = [];
      let i: number;
      loop(data, dropKey, (_item, index, arr) => {
        ar = arr;
        i = index;
      });
      if (dropPosition === -1) {
        ar.splice(i!, 0, dragObj!);
      } else {
        ar.splice(i! + 1, 0, dragObj!);
      }
    }
    if (dragItem.parentId === 0) {
      // 一级拖拽
      const customModelIds = data
        .filter(item => item.parentId === 0)
        .map(item => ({
          customSourceCategoryId: item.customSourceCategoryId,
        }));

      apiModeChangeSort(customModelIds).then((res: any) => {
        if (res.data.code === 200) {
          Toast('success', '操作成功');
          getClassify();
        }
      });
    } else {
      // 二级拖拽
      loop(data, dragItem.parentId, item => {
        const customModelIds = item.children.map(
          (item: { customSourceCategoryId: number }) => ({
            customSourceCategoryId: item.customSourceCategoryId,
          }),
        );
        apiModeChangeSort(customModelIds).then((res: any) => {
          if (res.data.code === 200) {
            Toast('success', '操作成功');
            getClassify();
          }
        });
      });
    }
    setCategoryTreeList(data);
  };

  // 添加操作按钮
  const addOpreation = (item: any) => {
    const addChild = (e: any) => {
      // eslint-disable-next-line no-debugger
      // debugger;
      setCategoryTreeList((s: any) => {
        const key = Number(e.key.split(',')[0]);
        setExpandedKey(() => key);
        loop(s, key, item => {
          const random = Math.floor(Math.random() * 10000000000);
          item.children?.push({
            // ...cloneDeep(item),
            title: addOpreation({
              ...cloneDeep({
                ...item,
                canEdit: true,
                customSourceCategoryId: item.customSourceCategoryId + random,
                key: item.customSourceCategoryId + random,
                name: '',
              }),
            }),
            // @ts-ignore
            flag: 'add',
            customSourceCategoryId: item.customSourceCategoryId + random,
            key: item.customSourceCategoryId + random,
            level: item.level + 1,
            children: [],
            parentId: item.customSourceCategoryId,
          });
        });
        return [...s];
      });
      // setCategoryTreeList([...categoryTreeList])
    };
    const onInputBlur = (e: any) => {
      const key = e.target.dataset.key || 1;
      setCategoryTreeList((s: any) => {
        loop(s, Number(key), item => {
          const { parentId, name, flag } = item;

          if (!name) {
            getClassify();
            return;
          }
          if (flag === 'edit') {
            apiCategoryEdit({ name, customSourceCategoryId: key }).then(
              (res: any) => {
                if (res.data.code === 200) {
                  Toast('success', '修改成功');
                  getClassify();
                }
              },
            );
          } else if (flag === 'add') {
            apiCategoryAdd({
              parentId,
              name,
              customModelId,
            }).then((res: any) => {
              if (res.data.code === 200) {
                Toast('success', '添加成功');
                getClassify();
              }
            });
          }
        });
        return [...s];
      });
    };
    const onKeyDown = (e: any) => {
      if (e.keyCode === 13) {
        onInputBlur(e);
      }
    };
    const onInput = (e: any) => {
      const { value } = e.target;
      const key = e.target.dataset.key || 1;
      setCategoryTreeList((s: any) => {
        loop(s, Number(key), item => {
          item.name = value;
        });
        return [...s];
      });
    };
    const add = (
      <Menu.Item key={`${item.customSourceCategoryId},1`} onClick={addChild}>
        增加子级
      </Menu.Item>
    );
    const edit = (
      <Menu.Item
        key={`${item.customSourceCategoryId},2`}
        onClick={e => {
          const key = Number(e.key.split(',')[0]);
          setCategoryTreeList((s: any) => {
            loop(s, key, item => {
              item.canEdit = true;
              item.flag = 'edit';
              item.title = addOpreation(item);
            });
            return [...s];
          });
        }}
      >
        编辑
      </Menu.Item>
    );
    const deletes = (
      <Menu.Item
        key={`${item.customSourceCategoryId},3`}
        onClick={e => {
          const key = Number(e.key.split(',')[0]);
          setDeleteVisible(true);
          setSourceCategoryId(key);
        }}
      >
        删除
      </Menu.Item>
    );

    const inputDom = (
      <Input
        autoFocus
        defaultValue={item.name}
        onInput={onInput}
        data-key={item.customSourceCategoryId}
        onBlur={onInputBlur}
        onKeyDown={onKeyDown}
      />
    );
    if (classifyType === 2) {
      return (
        <div className='classify-info'>
          {item.canEdit ? inputDom : <span className='tit'>{item.name}</span>}

          <Dropdown
            overlay={
              <Menu className='drop-box'>
                {item.level < 5 ? add : ''}
                {edit}
                {deletes}
              </Menu>
            }
          >
            {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a className='ant-dropdown-link' onClick={e => e.preventDefault()}>
              <MoreOutlined />
            </a>
          </Dropdown>
        </div>
      );
    }

    return (
      <div className='classify-info'>
        {item.canEdit ? inputDom : <span className='tit'>{item.name}</span>}
        {(item.level >= 2 && item.level < 5) || item.level >= 3 ? (
          <Dropdown
            overlay={
              <Menu className='drop-box'>
                {item.level >= 2 && item.level < 5 ? add : ''}
                {item.level >= 3 ? edit : ''}
                {item.level >= 3 ? deletes : ''}
              </Menu>
            }
          >
            {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a className='ant-dropdown-link' onClick={e => e.preventDefault()}>
              <MoreOutlined />
            </a>
          </Dropdown>
        ) : (
          ''
        )}
      </div>
    );
  };
  // 删除分类
  const renderDeleteModal = () => (
    <Modal
      open={deleteVisible}
      title='删除'
      className='delete-modal'
      onCancel={() => {
        setDeleteVisible(false);
      }}
      onOk={() => {
        apiModelCategoryDeleted(sourceCategoryId).then((res: any) => {
          if (res.data.code === 200) {
            Toast('success', '删除成功');
            getClassify();
            setDeleteVisible(false);
          }
        });
      }}
    >
      <p>删除分类，将同时删除下级分类和分类下的排放源，确认继续？</p>
    </Modal>
  );

  // 列表转树添加操作按钮
  const listToTree = (list: string | any[]) => {
    const map: any = {};
    let node;
    const tree: any = [];
    let i;
    // eslint-disable-next-line no-plusplus
    for (i = 0; i < list.length; i++) {
      // eslint-disable-next-line
      list[i].children = [];
      // eslint-disable-next-line
      list[i].key = i;
      map[list[i].customSourceCategoryId] = list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      // eslint-disable-next-line
      list[i].key = 1000 + i;
      node = list[i];
      if (node.parentId !== 0) {
        map[node.parentId].children.push({
          ...node,
          key: node.customSourceCategoryId,
          title: addOpreation(node),
        });
      } else {
        tree.push({
          ...node,
          key: node.customSourceCategoryId,
          title: addOpreation(node),
        });
      }
    }
    return tree;
  };
  const returnFetchApi = (back: any) => ({
    data: back.data.rows,
    count: back.data.total,
  });
  // 获取分类列表
  const getClassify = () => {
    apiCategoryList(customModelId).then((res: any) => {
      const findChild: any = (arr: any) => {
        let fontItem;
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          if (item.children.length) {
            return findChild(item.children);
          }
          // eslint-disable-next-line prefer-destructuring
          fontItem = arr[0];
        }
        return fontItem;
      };
      setExpandedKey(0);
      setExpandKey(res.data.data?.map((item: any) => item.sourceCategoryId));

      if (res.data.rows.length) {
        setDefaultSelectedKeys([
          findChild(listToTree(res.data.rows))?.customSourceCategoryId,
        ]);
        setCategoryId(
          findChild(listToTree(res.data.rows))?.customSourceCategoryId,
        );
      }
      setCategoryList(res.data.rows);
      setCategoryTreeList(listToTree(res.data.rows));
    });
  };
  useEffect(() => {
    setClassify(classifyType);
    setBeforClassify(classifyType);

    getClassify();
  }, []);
  useEffect(() => {
    setExpandKey([...expandKey, expandedKey]);
  }, [expandedKey]);
  const childRender = (
    // return (
    <div className='classify-box'>
      <Row>
        <div style={{ width: 'calc(100% - 68px)', padding: '0 0 10px 10px' }}>
          <Select
            style={{ width: '100%' }}
            options={[
              { value: 2, label: '自定义分类' },
              { value: 1, label: 'ISO分类' },
              { value: 0, label: 'GHG分类' },
            ]}
            value={classify}
            onChange={value => {
              setClassify(value);
              setCutVisible(true);
            }}
          />
        </div>
        <div style={{ minWidth: 44 }}>
          {classify === 2 ? (
            <Button
              className='add-btn'
              type='text'
              onClick={() => {
                const random = Math.floor(Math.random() * 10000000000);
                setCategoryTreeList([
                  ...categoryTreeList,
                  {
                    title: addOpreation({
                      name: '',
                      canEdit: true,
                      level: 1,
                      customSourceCategoryId: random,
                      key: random,
                    }),
                    flag: 'add',
                    name: '',
                    parentId: 0,
                    customSourceCategoryId: random,
                    key: random,
                  },
                ]);
              }}
            >
              添加
            </Button>
          ) : (
            ''
          )}
        </div>
      </Row>
      {/* {classify ? ( */}
      <Tree.DirectoryTree
        className='draggable-tree'
        key={categoryTreeList}
        expandedKeys={expandKey}
        defaultSelectedKeys={defaultSelectedKeys}
        // icon={<MoreOutlined />}
        onExpand={keys => {
          setExpandKey([...keys]);
        }}
        draggable={{
          icon: <MenuOutlined />,
          nodeDraggable(e: any) {
            if (classify === 2) {
              return true;
            }
            return e.level !== 1 && e.level !== 2;
          },
        }}
        onDragStart={e => {
          setDragStart(e.event);
        }}
        onDragEnter={e => {
          setEnterNode(e.node);
        }}
        showIcon
        defaultExpandAll
        blockNode
        onDrop={onDrop}
        treeData={categoryTreeList}
        onSelect={(e, info) => {
          const { node }: { node: any } = info;
          if (node.requestFlag && !e.length) return;
          setCategoryId(Number(e[0]));
        }}
      />
    </div>
  );
  return (
    <div className='emissionManage'>
      <div className='left'>
        <CustResizable
          resizableCurrentSize={({ width }: { width: any }) => {
            setCurrentWidth(width);
          }}
          // eslint-disable-next-line react/no-unstable-nested-components
          childRender={() => childRender}
        />
      </div>
      <div
        className='right-box'
        style={{ width: `calc(100% - ${currentWidth}px)` }}
      >
        <div className='title-box'>
          <div className='info'>
            <span className='emission-name'>模型名称：{name}</span>
          </div>

          <div className='info'>
            {categoryId ? (
              <Button
                type='primary'
                style={{ margin: '0 10px 0 10px' }}
                onClick={() => {
                  history.push(
                    `${RouteMaps.enterpriseCarbonAccountAccountSelectEmission}?categoryId=${categoryId}&classifyType=${classify}`,
                  );
                }}
              >
                选择
              </Button>
            ) : (
              ''
            )}
          </div>
        </div>
        {categoryId ? (
          <CommonTable
            key={categoryId}
            columns={[...indexColumn, ...tableColumns]}
            scroll={{ y: '67vh' }}
            fetchApi={async params => {
              setPage({ current: params.page, pageSize: params.size });
              return apiCategorySourceList(categoryId);
            }}
            returnFetchApi={returnFetchApi}
          />
        ) : (
          ''
        )}
      </div>
      <Modal
        width={400}
        title='变更分类'
        open={visible}
        okText='确认'
        cancelText='取消'
        onCancel={() => setVisible(false)}
        onOk={() => {
          const { customSourceId, sourceCategoryId } =
            form.getFieldsValue(true);
          apiModeChange({
            customSourceId,
            customSourceCategoryId: categoryId,
            targetCategoryId: sourceCategoryId,
          }).then((res: any) => {
            if (res.data.code === 200) {
              Toast('success', '变更成功');
              setVisible(false);
              refrash();
            }
          });
        }}
      >
        <FormItemUtil
          antdFormProps={basicsFormProps}
          formItems={formItems}
          paddRight={30}
        />
      </Modal>
      <Modal
        width={400}
        title='提示'
        open={cutVisible}
        okText='确认'
        cancelText='取消'
        onCancel={() => {
          setCutVisible(false);
          setClassify(beforClassify);
        }}
        onOk={() => {
          updateUrls('classifyType', String(classify));

          apiCategoryChange({
            customModelId,
            categoryType: classify,
          }).then(() => {
            getClassify();
            setBeforClassify(classify);
          });
          setCutVisible(false);
        }}
      >
        <p>切换分类，将删除原有分类及分类下排放源列表，确认继续？</p>
      </Modal>
      <FormActions
        buttons={[
          {
            type: 'default',
            title: '返回',
            onClick: async () => {
              history.goBack();
            },
          },
        ]}
      />
      {renderDeleteModal()}
    </div>
  );
};
export default SupplierDashboardPage;
