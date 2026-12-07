/**
 * @description:来源详情
 */

import { Descriptions, Radio } from 'antd';
import { useState, useEffect } from 'react';

import { unitColumns } from './column';
import style from './index.module.less';
import { infoUnitFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import { getUnitDetailTableApi } from './service';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';
import TableWithSerialNumber from '../../components/DataBaseDetailTable/DataBaseDetailTable';

const UnitInfo = () => {
  const urlId = getQueryParam('id');
  const urlDataSetType = getQueryParam('dataSetType');
  /** 基本信息详情 */
  const [detailInfo, setDetailInfo] = useState<Record<string, any>>();
  const [activeTab, setActiveTab] = useState('info');
  const getDetailInfo = async () => {
    const { data } = await apiDetailMap[
      urlDataSetType as unknown as keyof typeof apiDetailMap
    ](Number(urlId));
    setDetailInfo(data?.data);
  };
  useEffect(() => {
    if (activeTab === 'info') {
      getDetailInfo();
    }
  }, [activeTab, urlId, urlDataSetType]);
  return (
    <div>
      <Radio.Group
        buttonStyle='solid'
        defaultValue='info'
        className={style.buttonGroup}
        onChange={e => setActiveTab(e.target.value)}
      >
        <Radio.Button value='info'>基本信息</Radio.Button>
        <Radio.Button value='unit'>单位列表</Radio.Button>
      </Radio.Group>
      {/* 基本信息 */}
      {activeTab === 'info' &&
        infoUnitFiledColumns?.map(child => (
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
      {/* 单位列表表格 */}
      {activeTab === 'unit' && (
        <TableWithSerialNumber
          columns={unitColumns}
          rowKey='id'
          requestApi={async params => {
            const { pageSize } = params;
            return getUnitDetailTableApi({
              pageNum: Number(params.current),
              pageSize: Number(pageSize),
              unitGroupId: Number(urlId),
            });
          }}
        />
      )}
    </div>
  );
};

export default UnitInfo;
