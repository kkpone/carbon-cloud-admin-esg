/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, Cascader, Col, Drawer, Form, Row, Select } from 'antd';
import { FC, useEffect, useMemo, useState } from 'react';

import { filterPrevQuestions } from '../utils';
import styles from '../index.module.less';

const REPORT_VERSION = [
  { value: 1, label: '完整' },
  { value: 2, label: '中小企业（SME）版' },
];

const REPORT_MODULE = [
  { value: 1, label: '气候变化' },
  { value: 2, label: '水' },
  { value: 3, label: '森林' },
  { value: 4, label: '生物多样性' },
  { value: 5, label: '塑料' },
];

type LogicDrawerProps = {
  open: boolean;
  jsonSchemaRef: { current: any[] };
  instance: any;
  groupId: string;
  questionId?: string;
  title?: string;
  hasExtraInfo?: boolean;
  businessOptions?: { value: string; label: string }[];
  otherContentOptions?: { value: string; label: string }[];
  onConfirm: (logic: any) => void;
  onCancel: () => void;
};

const LogicDrawer: FC<LogicDrawerProps> = ({
  open,
  title,
  hasExtraInfo,
  jsonSchemaRef,
  instance,
  questionId,
  groupId,
  businessOptions,
  otherContentOptions,
  onConfirm,
  onCancel,
}) => {
  const [logics, setLogics] = useState<any[]>([]);
  const [selectQuestions, setSelectQuestions] = useState<any[]>([]);

  const instanceArray = useMemo(() => {
    return instance instanceof Array ? instance : Array(instance);
  }, [instance]);

  const questionOptionMap = useMemo(() => {
    const optionMap: Record<string, { value: string; label: string }[]> = {};

    const visitQuestions = (questions: any[]) => {
      (questions || []).forEach(question => {
        optionMap[question.id] = question.options;

        if (question.children) {
          visitQuestions(question.children);
        }
      });
    };

    visitQuestions(selectQuestions);
    return optionMap;
  }, [selectQuestions]);

  useEffect(() => {
    if (open) {
      setSelectQuestions(
        filterPrevQuestions({
          jsonSchema: jsonSchemaRef.current,
          groupId,
          questionId,
        }),
      );
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      setLogics(
        instanceArray.map(item => {
          return {
            ...item.logic,
          };
        }),
      );
    } else {
      setLogics([]);
    }
  }, [instance, open]);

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
              {hasExtraInfo && (
                <Form layout='vertical'>
                  <Row>
                    <Col span={11}>
                      <Form.Item label='行业'>
                        <Select
                          value={logic.business}
                          placeholder='请选择'
                          mode='tags'
                          options={businessOptions}
                          onChange={business => {
                            Object.assign(logic, {
                              business:
                                business?.length > 0 ? business : undefined,
                            });
                            setLogics([...logics]);
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={2} />
                    <Col span={11}>
                      <Form.Item label='版本'>
                        <Select
                          value={logic.reportVersion}
                          placeholder='请选择'
                          mode='tags'
                          options={REPORT_VERSION}
                          onChange={reportVersion => {
                            Object.assign(logic, {
                              reportVersion:
                                reportVersion?.length > 0
                                  ? reportVersion
                                  : undefined,
                            });
                            setLogics([...logics]);
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item label='邀请方'>
                        <Select
                          value={logic.otherContent}
                          placeholder='请选择'
                          mode='tags'
                          options={otherContentOptions}
                          onChange={otherContent => {
                            Object.assign(logic, {
                              otherContent:
                                otherContent?.length > 0
                                  ? otherContent
                                  : undefined,
                            });
                            setLogics([...logics]);
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item label='问卷模块'>
                        <Select
                          value={logic.reportModule}
                          placeholder='请选择'
                          mode='tags'
                          options={REPORT_MODULE}
                          onChange={reportModule => {
                            Object.assign(logic, {
                              reportModule:
                                reportModule?.length > 0
                                  ? reportModule
                                  : undefined,
                            });
                            setLogics([...logics]);
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              )}
              <div className={styles.questionReactionContent}>
                <Cascader
                  rootClassName={styles.questionReactionCascader}
                  fieldNames={{ value: 'id' }}
                  options={selectQuestions}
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
                          path: selected.path,
                          id: selected.id,
                          options: selected.options,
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
                  options={questionOptionMap[question.id]}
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

export default LogicDrawer;
