/**
 * @description:来源详情
 */

import { Descriptions } from 'antd';
import { useState, useEffect } from 'react';

import style from './index.module.less';
import { infoSourceFiledColumns } from './info';
import { renderDescriptionItem } from './renderItem';
import { apiDetailMap } from '../../../config';
import { getQueryParam } from '../../../utils';

const SourceInfo = () => {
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
  }, [urlDataSetType, urlId]);
  return (
    <div>
      {/* 基本信息 */}
      {infoSourceFiledColumns?.map(child => (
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

export default SourceInfo;
