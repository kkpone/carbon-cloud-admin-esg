import { CloseOutlined } from '@ant-design/icons';
import { Timeline } from 'antd';
import { FC } from 'react';

import styles from './index.module.less';
import { RecordType } from '../../service';

export interface IRecordProps {
  record: RecordType[];
  close?: () => void;
}

const textMap: {
  [key: string]: string;
} = {
  REMOVE: '删除',
  ADD: '新增',
  UPDATE: '更新',
};

export const Record: FC<IRecordProps> = props => {
  const { record, close } = props;
  return (
    <div className={styles.wrapper}>
      <div className={styles.close} onClick={() => close?.()}>
        <CloseOutlined />
      </div>
      <Timeline>
        {record?.map(item => (
          <Timeline.Item>
            <div className={styles.item}>
              <div className={styles.header}>
                <div className={styles.time}>{item.time}</div>
                <div className={styles.operator}>提交人：{item.operator}</div>
              </div>
              <div className={styles.editFields}>
                {item.editFields.map(field => (
                  <div className={styles.fieldItem}>
                    <div className={styles.fieldName}>{field.fieldName}</div>
                    <div className={styles.change}>
                      <div className={styles.label}>从</div>
                      <div className={styles.value}>{field.oldValue}</div>
                    </div>
                    <div className={styles.change}>
                      <div className={styles.label}>到</div>
                      <div className={styles.value}>{field.newValue}</div>
                    </div>
                  </div>
                ))}
              </div>
              {item.labelList.length > 0 && (
                <div className={styles.labelList}>
                  <div className={styles.labelOpera}>标签信息改动</div>
                  {item.labelList.map(label => (
                    <div className={styles.labelItem}>
                      <div className={styles.operation}>
                        {textMap[label.changeType]}标签（{label.labelType}）
                      </div>
                      <div className={styles.editFields}>
                        {label.changes.map(field => (
                          <div className={styles.fieldItem}>
                            <div className={styles.fieldName}>
                              {field.fieldName}
                            </div>
                            {label.changeType !== 'ADD' && (
                              <div className={styles.change}>
                                {label.changeType === 'UPDATE' && (
                                  <div className={styles.label}>从</div>
                                )}
                                <div className={styles.value}>
                                  {field.oldValue}
                                </div>
                              </div>
                            )}
                            {label.changeType !== 'REMOVE' && (
                              <div className={styles.change}>
                                {label.changeType === 'UPDATE' && (
                                  <div className={styles.label}>到</div>
                                )}
                                <div className={styles.value}>
                                  {field.newValue}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div>{item.factorRelated}</div>
            </div>
          </Timeline.Item>
        ))}
        {!record?.length && (
          <Timeline.Item>
            <div
              style={{
                paddingTop: '10px',
              }}
            >
              无修改记录
            </div>
          </Timeline.Item>
        )}
      </Timeline>
    </div>
  );
};
