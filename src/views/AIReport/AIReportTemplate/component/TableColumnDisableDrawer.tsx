import { Button, Cascader, Drawer, Select } from 'antd';
import { FC, useEffect, useMemo, useState } from 'react';

import styles from '../index.module.less';

export interface ITableColumnDisableDrawerProps {
  open: boolean;
  instance: any;
  title?: string;
  onConfirm: (logic: any) => void;
  onCancel: () => void;
}

export const TableColumnDisableDrawer: FC<ITableColumnDisableDrawerProps> = ({
  open,
  title,
  instance,
  onConfirm,
  onCancel,
}) => {
  const [logics, setLogics] = useState<any[]>([]);

  const instanceArray = useMemo(() => {
    return instance instanceof Array ? instance : Array(instance);
  }, [instance]);

  useEffect(() => {
    if (open) {
      setLogics(
        instanceArray.map(item => {
          return {
            ...item.disableLogic,
          };
        }),
      );
    } else {
      setLogics([]);
    }
  }, [instanceArray, open]);

  return (
    <Drawer
      width={672}
      title={title ?? '题目逻辑'}
      open={open}
      footer={
        <div className={styles.drawerFooter}>
          <Button onClick={onCancel}>取消</Button>
          <Button
            rootClassName={styles.drawerConfirmBtn}
            type='primary'
            onClick={() => onConfirm(logics)}
          >
            确认
          </Button>
        </div>
      }
      onClose={onCancel}
    >
      {logics.map((logic, index) => {
        const question = logic.question || {};
        return (
          // eslint-disable-next-line react/no-array-index-key
          <div className={styles.logicItem} key={index}>
            <div
              className={styles.logicTitle}
              title={
                instanceArray[index]?.title ||
                instanceArray[index]?.label ||
                '-'
              }
            >
              {instanceArray[index]?.title ||
                instanceArray[index]?.label ||
                '-'}
            </div>
            <div className={styles.logicContent}>
              <div className={styles.questionReactionContent}>
                <Cascader
                  rootClassName={styles.questionReactionCascader}
                  fieldNames={{ value: 'id', label: 'title' }}
                  options={instanceArray.filter(
                    (item, innerIndex) => innerIndex !== index,
                  )}
                  value={question.path}
                  placeholder='问题'
                  showCheckedStrategy={Cascader.SHOW_CHILD}
                  onChange={(_, selectedOptions) => {
                    if (!selectedOptions) {
                      Object.assign(logic, {
                        question: undefined,
                      });
                    } else {
                      const selected: any = [...selectedOptions].pop();
                      Object.assign(logic, {
                        question: {
                          path: selected.id,
                          id: selected.id,
                          options: selected.schema.enum,
                        },
                      });
                    }
                    setLogics([...logics]);
                  }}
                />
                <Select
                  rootClassName={styles.questionReactionSelect}
                  value={question.value}
                  allowClear
                  placeholder='请选择选项'
                  options={logic.question?.options}
                  mode='tags'
                  onChange={value => {
                    Object.assign(logic, {
                      question: {
                        ...question,
                        value,
                      },
                    });
                    setLogics([...logics]);
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </Drawer>
  );
};
