import { FC, useEffect, useState } from 'react';

import { IconAlibaba } from '@/components/IconFont';

import styles from './index.module.less';
import lineSvg from './line.svg';
import { apiGetCarbonAuthInfo } from '@/views/certification/service';
import { CarbonAuthInfoData } from '@/views/certification/type';
import { GWPinfo } from '@/views/enterpriseCarbonAccount2/listInfo/util';

const TimeType = ['年', '季度', '月', '自定义'];

export interface IOrgCardProps {
  id?: string;
}

export const OrgCard: FC<IOrgCardProps> = props => {
  const { id } = props;

  const [info, setInfo] = useState<CarbonAuthInfoData>();

  useEffect(() => {
    const getInfo = async () => {
      if (id) {
        const res = await apiGetCarbonAuthInfo({ id });
        if (res) {
          setInfo(res.data.data);
        }
      }
    };
    if (id) {
      getInfo();
    }
  }, [id]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>
        <div className={styles.nameWrapper}>
          <IconAlibaba type='icon-icon_hesuanfenzu' />
          <div className={styles.name}>{info?.reportName}</div>
        </div>
        <div className={styles.number}>主体数量：{info?.mainCounts}</div>
      </div>
      <div className={styles.content}>
        <div className={styles.item}>
          <div className={styles.itemTitle}>核算周期</div>
          <div className={styles.itemContent}>{info?.period}</div>
        </div>
        <div className={styles.item}>
          <div className={styles.itemTitle}>核算维度</div>
          <div className={styles.itemContent}>
            按{TimeType[info?.timeType || 0]}
          </div>
        </div>
        <div className={styles.item}>
          <div className={styles.itemTitle}>总排放量/tCO₂e</div>
          <div className={styles.itemContent}>{info?.totalQuantity}</div>
        </div>
        <div className={styles.line}>
          <img src={lineSvg} alt='' />
        </div>
        <div className={styles.item}>
          <div className={styles.itemTitle}>基准年</div>
          <div className={styles.itemContent}>{info?.baseYear}</div>
        </div>
        <div className={styles.item}>
          <div className={styles.itemTitle}>基准年排放/tCO₂e</div>
          <div className={styles.itemContent}>{info?.baseQuantity}</div>
        </div>
      </div>
      <div className={styles.des}>
        <div className={styles.updateTime}>更新时间：{info?.updateTime}</div>
        <div className={styles.gwp}>
          GWP版本：{GWPinfo.find(item => item.value === info?.gwp)?.label}
        </div>
      </div>
    </div>
  );
};
