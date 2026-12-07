/**
 * @description:流特性详情
 */

import { Descriptions } from 'antd';
import { useState, useEffect } from 'react';

import style from './index.module.less';
import { infoFlowProprietyFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';

const FlowPropertyInfo = () => {
  const urlId = getQueryParam('id');
  const urlDataSetType = getQueryParam('dataSetType');
  /** 基本信息详情 */
  const [detailInfo, setDetailInfo] = useState<Record<string, any>>();
  const getDetailInfo = async () => {
    const { data } = await apiDetailMap[
      urlDataSetType as unknown as keyof typeof apiDetailMap
    ](Number(urlId));
    setDetailInfo(data?.data);
  };
  useEffect(() => {
    getDetailInfo();
  }, [urlId, urlDataSetType]);
  return (
    <div>
      {/* 基本信息 */}
      {infoFlowProprietyFiledColumns?.map(child => (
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
    </div>
  );
};

export default FlowPropertyInfo;
