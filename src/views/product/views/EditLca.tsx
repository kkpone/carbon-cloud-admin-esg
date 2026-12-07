/**
 * @file 编辑LCA数据
 */
import { createContext, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Button, Col, Row } from 'antd';
import SideBar from './lcaEdit/Siderbar';
import ContentArea from './lcaEdit/Content';
import './index.scss';
import { classifyModelProcessqueryByTreeLca } from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import { checkFilter, treeDataSplit } from './indexJson';

export const AppContact = createContext({});
function EditLca() {
  const history = useHistory();

  const [state, setState] = useState<{
    treeList: any[];
    treeSelect: any;
    Recordlist: any;
    hasModuleIds: number | string | null;
  }>({
    treeList: [],
    treeSelect: {},
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    Recordlist: JSON.parse(sessionStorage.getItem('record') as string),
    hasModuleIds: '',
  });
  const filterData = (menuData: any) => {
    menuData.sort((a: any, b: any) => {
      return a.ordernum > b.ordernum ? 1 : -1;
    });
    let key = '';
    if (menuData[0].children.length > 0) {
      if (menuData[0].children[0].children.length > 0) {
        if (menuData[0].children[0].children.length > 1) {
          filterData(menuData[0].children[0].children);
        }
      } else {
        // eslint-disable-next-line
        key = menuData[0].children[0];
      }
    }
    if (key === '') {
      // eslint-disable-next-line
      key = menuData[0];
    }

    return key;
  };
  const filterSelect = (data: any) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return data.children.length > 0 ? filterData(data.children) : data;
  };

  const initPageList = () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const list: {
      id: string;
      classifyId: string;
      industryId: string;
    } = JSON.parse(sessionStorage.getItem('record') as string);

    classifyModelProcessqueryByTreeLca({
      // @ts-ignore
      id: list.id,
      classifyId: list.classifyId,
      industryId: list.industryId,
    }).then((res: any) => {
      if (res.data.code && res.data.code !== 200)
        VerifyUtils.Toast('info', res.data.data);
      else if (res.data.data.defaultProcessModels !== null) {
        sessionStorage.setItem(
          'hasModuleIds',
          JSON.stringify(res.data.data.hasModuleIds),
        );
        const checkall = sessionStorage.getItem('recordSelect')
          ? res.data.data.defaultProcessModels.filter((item: any) => {
              return (
                item.modelId ===
                JSON.parse(sessionStorage.getItem('recordSelect') as string)
                  .modelId
              );
            })
          : [];
        if (checkall.length === 0) {
          sessionStorage.setItem(
            'recordSelect',
            JSON.stringify(
              filterSelect(
                checkFilter(
                  res.data.data.defaultProcessModels,
                  res.data.data.dischargeModels[0].processId,
                )[0],
              ),
            ),
          );
        }

        treeDataSplit(res.data.data.defaultProcessModels, 'dels');
        const newList = checkFilter(
          res.data.data.defaultProcessModels,
          res.data.data.dischargeModels[0].processId,
        );
        newList.sort((a: any, b: any) => {
          return a.ordernum > b.ordernum ? 1 : -1;
        });
        newList.forEach((atem: any) => {
          if (atem.children.length > 0) {
            atem.children.sort((a: any, b: any) => {
              return a.ordernum > b.ordernum ? 1 : -1;
            });
          }
        });
        setState({
          ...state,
          treeList: newList,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          treeSelect:
            checkall.length > 0
              ? checkall[0]
              : filterSelect(
                  checkFilter(
                    res.data.data.defaultProcessModels,
                    res.data.data.dischargeModels[0].processId,
                  )[0],
                ),
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          hasModuleIds:
            res.data.data.hasModuleIds === null
              ? ''
              : res.data.data.hasModuleIds[0],
        });
      }
    });
  };
  useEffect(() => {
    initPageList();
  }, []);
  return (
    <div className='EditLca'>
      {state.hasModuleIds !== '' ? (
        <AppContact.Provider value={{ state, setState }}>
          <Row>
            <Col span={4}>
              <SideBar />
            </Col>
            <Col span={20}>
              <ContentArea />
            </Col>
          </Row>
        </AppContact.Provider>
      ) : (
        ''
      )}
      <div className='afterBack'>
        <Button
          type='primary'
          onClick={() => {
            history.push('/product/index');
          }}
        >
          返回
        </Button>
      </div>
    </div>
  );
}
export default EditLca;
