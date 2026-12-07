import { Drawer } from 'antd';
import { DrawerProps, Timeline } from 'antd/lib';
import { isUndefined } from 'lodash-es';
import { FC, memo } from 'react';

import style from './index.module.less';
import { ApplyRecordsReturn } from '../../type';

interface AuditRecordDrawerProps extends DrawerProps {
  auditData: ApplyRecordsReturn[];
}

enum AUDITSTATUS {
  FAIL = 3,
  SUCCESS = 2,
}

export const AUDITSTATUS_COLOR = {
  [AUDITSTATUS.FAIL]: '#ed5555',
  [AUDITSTATUS.SUCCESS]: '#0cbf9f',
};

export const AUDITSTATUS_ICON = {
  [AUDITSTATUS.FAIL]: 'icon-icon_reject',
  [AUDITSTATUS.SUCCESS]: 'icon-icon_approve',
};

// 审核记录抽屉
const AuditRecordDrawer: FC<AuditRecordDrawerProps> = ({
  auditData = [],
  ...rest
}) => (
  <Drawer
    {...rest}
    mask={false}
    width={448}
    rootClassName={style.auditRecordDrawer}
  >
    <div className={style.auditContent}>
      <Timeline>
        {!auditData?.length && <div className={style.noData}>暂无审核记录</div>}
        {auditData?.map((ad, i) => {
          const {
            comment,
            actDesc,
            actType,
            createTime = '-',
            updateByName,
          } = ad;

          const color =
            !isUndefined(actType) &&
            i === 0 &&
            [AUDITSTATUS.FAIL, AUDITSTATUS.SUCCESS]?.includes(actType)
              ? AUDITSTATUS_COLOR[Number(actType) as AUDITSTATUS]
              : '#D2D6DA';

          return (
            <Timeline.Item color={color}>
              <div className={style.lineContent}>
                <div className={style.title}>{actDesc}</div>
                <div className={style.extra}>
                  <span className={style.time}>{createTime}</span>
                  <span className={style.name}>{updateByName}</span>
                </div>
                {comment && <div className={style.des}>{comment}</div>}
              </div>
            </Timeline.Item>
          );
        })}
      </Timeline>
    </div>
  </Drawer>
);

export default memo(AuditRecordDrawer);
