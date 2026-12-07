/**
 * 碳账户 --- 场景管理
 * @returns
 */
import { AxiosResponse } from 'axios';
import { useHistory } from 'react-router-dom';
import { useRef, useState } from 'react';
import { message, Modal } from 'antd';
import { RouteMaps } from '@/router';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { sceneManagementColumns } from './tableModel';
import {
  ApiGetSceneManagement,
  sceneManagementDetailLoaction,
  sceneManagementTableItem,
} from './type';
import '../index.less';
import {
  ApiSceneManagementdListGet,
  ApiSceneManagementdListPostStatus,
} from './service';
import { TableRef } from '@/components/TableUtil/types/common';

const CarbonAccountSceneManagement = () => {
  const childRef = useRef<TableRef>();
  /** table的loading */
  const [tableLoading, setTableLoading] = useState<boolean>(false);
  /** 对应的列表详情 */
  const [listInfo, setListInfo] = useState<sceneManagementTableItem>();
  /** 停用或者启用 */
  const [stopOrOpenModel, setStopOrOpenModel] = useState<boolean>(false);
  const history = useHistory<sceneManagementDetailLoaction>();
  const returnFetchApi = (back: AxiosResponse<ApiGetSceneManagement>) => {
    return {
      data: back.data.data.rows,
      count: back.data.data.total,
    };
  };
  // 启用或者停用
  const openOrCloseClick = async (item: sceneManagementTableItem) => {
    setTableLoading(true);
    // 停用
    if (item.sceneStatus === 1) {
      const res = await ApiSceneManagementdListPostStatus({
        id: item.id,
        sceneStatus: 0,
      });
      if (res.data.code === 200) {
        message.success('启用成功');
        childRef.current?.reset();
      } else {
        message.error(res.data.msg);
      }
    } else {
      setListInfo(item);
      setStopOrOpenModel(true);
    }
    setTableLoading(false);
  };
  /** 表头 */
  const columns = [
    ...sceneManagementColumns(),
    {
      title: '操作',
      dataIndex: 'set',
      render: (val: string, item: sceneManagementTableItem) => {
        return (
          <div>
            <span
              onClick={() => {
                history.push(RouteMaps.carbonAccountSceneManagementDetail, {
                  status: 'detail',
                  id: item.id,
                });
              }}
              className='textBule'
            >
              查看
            </span>
            <span
              className='textBule'
              onClick={() => {
                history.push(RouteMaps.carbonAccountSceneManagementEdit, {
                  status: 'edit',
                  id: item.id,
                });
              }}
            >
              编辑
            </span>
            <span onClick={() => openOrCloseClick(item)} className='textBule'>
              {item.sceneStatus === 0 ? '停用' : '启用'}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className='bossCarbonAccount'>
      <div className='table'>
        <CommonTable<sceneManagementTableItem, any>
          bordered
          cRef={childRef}
          pageSize={10}
          fetchApi={ApiSceneManagementdListGet}
          returnFetchApi={returnFetchApi}
          columns={columns}
          rowKey='id'
        />
      </div>
      <div>
        <Modal
          title='提示'
          maskClosable={false}
          className='userListModelClass'
          open={stopOrOpenModel}
          okButtonProps={{
            loading: tableLoading,
          }}
          onOk={async () => {
            if (!listInfo) return;
            setTableLoading(true);

            const res = await ApiSceneManagementdListPostStatus({
              id: listInfo.id,
              sceneStatus: 1,
            });
            if (res.data.code === 200) {
              message.success('停用成功');
              setStopOrOpenModel(false);
              childRef.current?.reset();
            } else {
              message.error(res.data.msg);
            }

            setTableLoading(false);
          }}
          onCancel={() => setStopOrOpenModel(false)}
        >
          <div>停用后，该场景下将不再统计减碳量和积分，请确定是否继续？</div>
        </Modal>
      </div>
    </div>
  );
};

export default CarbonAccountSceneManagement;
