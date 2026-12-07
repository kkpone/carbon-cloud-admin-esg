import { useEffect, useMemo, useState, useContext, createContext } from 'react';
import { useHistory } from 'react-router-dom';
import { Button, Modal } from 'antd';
import { AppContact } from '../EditLca';

import BaseTable from '@/components/BaseTable';
import { Column } from '@/views/auth/history/service';
import PageWrap from '@/views/components/PageWrap';
import { SelectBar, SelectCon, selectDetial } from './indexJson';
import '../index.scss';
import {
  countLcaSystem,
  cpModelMaterials,
  modelMaterialsdeleteById,
  modelMaterialsqueryByPage,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import ConfigModal from './AddEdit/Model';
import { filterDate } from '../TableMerge';

export const ModelContact = createContext({});
function ContentArea() {
  // @ts-ignore
  const { state } = useContext(AppContact);
  const [showModelList, setShowModelList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tableList, setTableList] = useState<Column[]>([]);
  const [selectIndex, setSelectIndex] = useState('1-1');
  const history = useHistory();
  const [EditId, setEditId] = useState('');
  const [pageToatl, setPageTotal] = useState(0);
  const [pageList, setPageList] = useState({
    page: 1,
    size: 10,
  });
  const initpage = () => {
    setTableList([]);
    setLoading(true);
    let productivityType: string | number | null = '';
    if (state.treeSelect.modelName !== '数据统计') {
      if (state.treeSelect.modelName === '产率计算') {
        if (selectIndex === '1-1') productivityType = 1;
        if (selectIndex === '1-2') productivityType = 2;
        if (selectIndex === '1-3') productivityType = 3;
        if (selectIndex === '1-4') productivityType = 4;
      }

      // eslint-disable-next-line
      modelMaterialsqueryByPage({
        productivityType,
        // eslint-disable-next-line
        processId: state.treeSelect.modelId,
        // eslint-disable-next-line
        industryId: state.Recordlist.industryId,
        // eslint-disable-next-line
        classifyId: state.Recordlist.classifyId,
        // eslint-disable-next-line
        moduleId: state.hasModuleIds,
        page: pageList.page,
        size: pageList.size,
      })
        .then((res: any) => {
          if (res.data.code && res.data.code !== 200)
            VerifyUtils.Toast('info', res.data.data);
          else {
            setTableList(res.data.rows.length > 0 ? res.data.rows : []);
            setPageTotal(res.data.total);
            setLoading(false);
          }
        })
        .catch(() => {
          setLoading(false);
        });
    } else {
      countLcaSystem({
        industryId: JSON.parse(sessionStorage.getItem('record') as string)
          .industryId,
        moduleId: JSON.parse(
          sessionStorage.getItem('hasModuleIds') as string,
        )[0],
        grandpaId: JSON.parse(sessionStorage.getItem('recordSelect') as string)
          .grandpaId,
        classifyId: JSON.parse(sessionStorage.getItem('record') as string)
          .classifyId,
      }).then((res: any) => {
        const parentlist = state.treeList;
        const Newparentlist = parentlist.filter((item: any) => {
          return item.key === res.data.data[0].grandpaId;
        });
        setLoading(false);
        res.data.data.sort((a: any, b: any) => {
          return a.ordernum > b.ordernum ? 1 : -1;
        });
        const orderlist = filterDate(Newparentlist, res.data.data);
        const arrlist: any = [
          ...orderlist,
          {
            dischargeAll: res.data.data[0].dischargeAll,
            realDischarge: res.data.data[0].dischargeAll,
          },
        ];
        setTableList(arrlist.length > 0 ? arrlist : []);
      });
    }
  };
  const operation = (e?: any, b?: any) => {
    switch (b) {
      case '编辑':
        if (
          state.treeSelect.modelName === '过程排放' ||
          state.treeSelect.modelName === '逸散排放' ||
          state.treeSelect.modelName === '产率计算'
        ) {
          setEditId(b.id);
          setShowModelList(true);
        } else {
          setShowModelList(false);
          history.push('/product/index/ProcessFlowConfiguration/Edit/Editlist');
        }
        sessionStorage.setItem('foreignId', e.foreignId);
        sessionStorage.setItem('edit', e.id);
        break;
      case '删除':
        Modal.confirm({
          // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          title: '提示',
          content: (
            <div>
              <p> 确认要删除{e.materialName}吗？</p>
            </div>
          ),
          onCancel() {
            sessionStorage.removeItem('edit');
          },
          onOk() {
            modelMaterialsdeleteById({ id: e.materialsId as string }).then(
              (res: any) => {
                if (res.data.code && res.data.code !== 200)
                  VerifyUtils.Toast('info', res.data.data);
                else {
                  VerifyUtils.Toast('success', res.data.msg);
                  sessionStorage.removeItem('edit');
                  initpage();
                }
              },
            );
          },
        });
        break;
      case '复制':
        // eslint-disable-next-line @typescript-eslint/no-floating-promises
        cpModelMaterials({ id: e.materialsId as string }).then((res: any) => {
          if (res.data.code !== 200 && res.data.code)
            VerifyUtils.Toast('info', res.data.data);
          else {
            initpage();
            VerifyUtils.Toast('success', res.data.msg);
          }
        });
        break;
      default:
        break;
    }
  };
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const columns: any = useMemo(() => {
    const check = state.treeSelect.modelName === '产率计算' ? selectIndex : '';

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return SelectBar(
      `0_${state.treeSelect.modelName as string}`,
      check as never,
      pageList.page || 1,
      operation,
      tableList,
    );
  }, [state.treeSelect, selectIndex, pageList.page, tableList]);

  const addMsg = () => {
    const check = state.treeSelect.modelName === '产率计算' ? selectIndex : '';
    sessionStorage.setItem('recordSelect', JSON.stringify(state.treeSelect));
    sessionStorage.setItem('foreignId', '');
    if (
      //   @ts-ignore
      SelectCon(
        // eslint-disable-next-line
        `0_${state.treeSelect.modelName as string}`,
        check as never,
      )?.url
    ) {
      history.push(
        //   @ts-ignore
        SelectCon(
          // eslint-disable-next-line
          `0_${state.treeSelect.modelName as string}`,
          check as never,
        )?.url,
      );
    }
    if (
      state.treeSelect.modelName === '过程排放' ||
      state.treeSelect.modelName === '逸散排放' ||
      state.treeSelect.modelName === '产率计算'
    ) {
      setShowModelList(true);
    } else {
      setShowModelList(false);
    }
  };
  useEffect(() => {
    if (showModelList === false) {
      setEditId('');
      initpage();
      sessionStorage.removeItem('edit');
    }
  }, [showModelList]);
  useEffect(() => {
    setLoading(true);
    initpage();
  }, [pageList.page, pageList.size]);
  useEffect(() => {
    setPageList({ ...pageList, size: 10, page: 1 });
    setLoading(true);
    initpage();
  }, [state.treeSelect.key, state.hasModuleIds, selectIndex]);

  const renderHeader = () => {
    if (state.treeSelect.modelName === '产率计算') {
      return (
        <div>
          <div className='headlineName'>{state.treeSelect.modelName}</div>
          <div className='headline'>
            <ul className='config_edit'>
              {selectDetial.map(item => {
                return (
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                  <li
                    className={selectIndex === item.id ? 'active' : ''}
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                    onClick={() => {
                      setSelectIndex(item.id);
                      sessionStorage.setItem(
                        'SelectIndex',
                        JSON.stringify(item.id),
                      );
                    }}
                  >
                    {item.name}
                  </li>
                );
              })}
            </ul>
            <Button type='primary' className='addBtn' onClick={addMsg}>
              新建数据
            </Button>
          </div>
        </div>
      );
    }
    if (state.treeSelect.modelName !== '数据统计') {
      return (
        <div className='headline'>
          <span className='title'>{state.treeSelect.modelName}</span>
          <Button type='primary' className='addBtn' onClick={addMsg}>
            新建数据
          </Button>
        </div>
      );
    }
    return <div className='headlineName'>{state.treeSelect.modelName}</div>;
  };

  return (
    <div>
      <PageWrap>
        {renderHeader()}

        <BaseTable
          scroll={{ x: '100px' }}
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          columns={columns}
          loading={loading}
          data={{
            list: tableList,
            page:
              state.treeSelect.modelName === '数据统计'
                ? null
                : {
                    page: pageList.page,
                    size: pageList.size,
                    dataTotal: pageToatl,
                  },
          }}
          rowKey='operTime'
          onChange={e => {
            // @ts-ignore
            setPageList({ ...pageList, page: e.current, size: e.pageSize });
          }}
        />
      </PageWrap>
      {/* 新增数据部分 */}
      {showModelList === true && (
        <ModelContact.Provider
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          value={{ showModelList, setShowModelList, selectIndex, EditId }}
        >
          <ConfigModal
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            name={state.treeSelect.modelName}
            closeModel={() => {
              setShowModelList(false);
            }}
          />
        </ModelContact.Provider>
      )}
    </div>
  );
}
export default ContentArea;
