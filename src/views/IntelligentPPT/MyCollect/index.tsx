import { useRequest } from 'ahooks';
import { Empty, Spin } from 'antd';
import { FC } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import backSvg from './back.svg';
import styles from './index.module.less';
import { CollectCard } from '../components/CollectCard';
import { queryCollectPPTAPI } from '../service';

export interface IHomeProps {}

export const MyCollect: FC<IHomeProps> = () => {
  const { data: recommendData, loading } = useRequest(queryCollectPPTAPI);

  const recommendInfo = recommendData?.data.data || [];

  const history = useHistory();

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}></div>
      <div className={styles.content}>
        <div className={styles.title}>
          <div>我的收藏</div>
        </div>
        <Spin spinning={loading}>
          {recommendInfo?.length > 0 ? (
            <div className={styles.hot}>
              {recommendInfo?.map(item => (
                <CollectCard {...item} key={`${item.id}${item.id}`} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <Empty description='暂无数据' />
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default MyCollect;
