/**
 * @description:联系人详情
 */

import { Descriptions } from 'antd';
import { useEffect, useState } from 'react';
import { infoContactFiledColumns } from './info';
import style from './index.module.less';
import { renderDescriptionItem } from './renderItem';
import { getQueryParam } from '../../../utils';
import { apiDetailMap } from '../../../config';

const ContactInfo = () => {
  /** 获取数据集id */
  const urlId = getQueryParam('id');
  /** 获取数据集类型 */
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
  }, [window.location.search]);
  return (
    <div>
      {infoContactFiledColumns?.map(child => (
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

export default ContactInfo;
