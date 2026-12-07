/**
 * @description:LCIAInfo详情
 */

import { Descriptions, Radio } from 'antd';
import { useState, useEffect } from 'react';

import { LciaColumns } from './columns';
import style from './index.module.less';
import { infoLCIAFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import { getLCIADetailTableApi } from './service';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';
import TableWithSerialNumber from '../../components/DataBaseDetailTable/DataBaseDetailTable';

const LCIAInfo = () => {
  const urlId = getQueryParam('id');
  const urlDataSetType = getQueryParam('dataSetType');

  const [selectedTab, setSelectedTab] = useState('info');

  /** 基本信息详情 */
  const [detailInfo, setDetailInfo] = useState<Record<string, any>>();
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
  }, [selectedTab, urlId, urlDataSetType]);

  return (
    <div>
      <Radio.Group
        buttonStyle='solid'
        defaultValue='info'
        className={style.buttonGroup}
        onChange={e => setSelectedTab(e.target.value)}
      >
        <Radio.Button value='info'>基本信息</Radio.Button>
        <Radio.Button value='factor'>特征因子</Radio.Button>
      </Radio.Group>
      {/* 基本信息 */}
      {selectedTab === 'info' &&
        infoLCIAFiledColumns?.map(child => (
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
      {/* 特征因子 */}
      {selectedTab === 'factor' && (
        <TableWithSerialNumber
          columns={LciaColumns}
          requestApi={async params => {
            const { current, pageSize } = params;
            return getLCIADetailTableApi({
              pageNum: Number(current),
              pageSize: Number(pageSize),
              lciaMethodId: Number(urlId),
            });
          }}
          rowKey='id'
        />
      )}
    </div>
  );
};

export default LCIAInfo;
