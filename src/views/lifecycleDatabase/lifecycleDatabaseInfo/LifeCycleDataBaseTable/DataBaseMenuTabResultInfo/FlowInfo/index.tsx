/**
 * @description 流数据集详情
 */
import { Descriptions, Radio } from 'antd';
import { useState, useEffect } from 'react';

import { flowColumns } from './columns';
import style from './index.module.less';
import { infoFlowFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import { getFlowDetailTableApi } from './service';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';
import TableWithSerialNumber from '../../components/DataBaseDetailTable/DataBaseDetailTable';

const FlowInfo = () => {
  const urlId = getQueryParam('id');
  const urlDataSetType = getQueryParam('dataSetType');
  const [detailInfo, setDetailInfo] = useState<Record<string, any>>();
  const [selectedTab, setSelectedTab] = useState('info');
  // const [tableData, setTableData] = useState([]);

  const getDetailInfo = async () => {
    const { data } = await apiDetailMap[
      urlDataSetType as unknown as keyof typeof apiDetailMap
    ](Number(urlId));
    setDetailInfo(data?.data);
  };

  useEffect(() => {
    if (selectedTab === 'info') {
      getDetailInfo();
    }
  }, [selectedTab, urlDataSetType, urlId]);

  return (
    <div>
      <Radio.Group
        buttonStyle='solid'
        defaultValue='info'
        className={style.buttonGroup}
        onChange={e => setSelectedTab(e.target.value)}
      >
        <Radio.Button value='info'>基本信息</Radio.Button>
        <Radio.Button value='flowProperty'>流特性</Radio.Button>
      </Radio.Group>
      {selectedTab === 'info' &&
        infoFlowFiledColumns?.map(child => (
          <Descriptions
            column={1}
            key={child?.title}
            title={child.title}
            bordered
            className={style.desBox}
            labelStyle={{
              width: 300,
            }}
          >
            {child?.infoItems?.map?.(item =>
              renderDescriptionItem(item, detailInfo),
            )}
          </Descriptions>
        ))}
      {selectedTab === 'flowProperty' && (
        // 使用示例
        <TableWithSerialNumber
          columns={flowColumns}
          requestApi={async params => {
            const { pageSize } = params;
            return getFlowDetailTableApi({
              pageNum: Number(params.current),
              pageSize: Number(pageSize),
              flowId: Number(urlId),
            });
          }}
          rowKey='id'
        />
      )}
    </div>
  );
};

export default FlowInfo;
