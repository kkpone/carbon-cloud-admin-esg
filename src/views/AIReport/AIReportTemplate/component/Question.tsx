/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  MinusCircleOutlined,
  PlusCircleFilled,
  PlusOutlined,
  PlusSquareOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {
  Input,
  Select,
  InputNumber,
  Checkbox,
  DatePicker,
  Table,
  Radio,
  Form,
} from 'antd';
import classNames from 'classnames';
import moment from 'dayjs';
import { debounce, isNil, omit } from 'lodash-es';
import { FC, memo, useEffect, useMemo, useRef, useState } from 'react';

import deleteIcon from '@/assets/icon/carbonLabel/icon_delete.svg';
import formulaIcon from '@/assets/icon/carbonLabel/icon_formula.svg';
import logicIcon from '@/assets/icon/carbonLabel/icon_logic.svg';

import ColumnPropertyModal from './ColumnPropertyModal';
import FormulaDrawer from './FormulaDrawer';
import LogicDrawer from './LogicDrawer';
import OptionModal from './OptionModal';
import { TableColumnDisableDrawer } from './TableColumnDisableDrawer';
import { QUESTION_TYPE, questionTypeList } from '../constant';
import styles from '../index.module.less';
import { nanoid } from '../utils';

const evt = new Event('updateCategory');

type QuestionProps = {
  question: Record<string, any>;
  groupId: string;
  index: number;
  jsonSchemaRef: { current: any[] };
  businessOptions: { value: string; label: string }[];
  otherContentOptions: { value: string; label: string }[];
  addQuestion: (index: number) => void;
  deleteQuestion: (questionId: string) => void;
};

const Question: FC<QuestionProps> = ({
  question: propsQuestion,
  index,
  groupId,
  jsonSchemaRef,
  businessOptions,
  otherContentOptions,
  addQuestion,
  deleteQuestion,
}) => {
  const updateFlagRef = useRef(false);

  const [question, setQuestion] = useState(() => ({ ...propsQuestion }));

  const [optionModalOpen, setOptionModalOpen] = useState(false);

  const [columnPropModalOpen, setColumnPropModalOpen] = useState(false);

  const [currColumns, setCurrColumns] = useState<Record<string, any>[] | null>(
    null,
  );

  const [logicDrawerProps, setLogicDrawerProps] = useState<{
    open: boolean;
    instance: any;
    type: string;
    title: string;
    hasExtraInfo?: boolean;
  }>({
    open: false,
    instance: {},
    type: '',
    title: '',
  });

  const [columnDisableProps, setColumnDisableDrawerProps] = useState<{
    open: boolean;
    instance: any;
    type: string;
    title: string;
    hasExtraInfo?: boolean;
  }>({
    open: false,
    instance: {},
    type: '',
    title: '',
  });

  const [formulaDrawerOpen, setFormulaDrawerOpen] = useState(false);

  const {
    title: questionTitle,
    description: questionDescription,
    enum: options,
    required,
    formula,
  } = question;
  const questionNum = question['x-num'];
  const questionId = question['x-designable-id'];
  const componentType = question['x-component'];
  const componentProps = question['x-component-props'] || {};
  const {
    maxLength,
    minLength,
    max,
    min,
    precision,
    startTime,
    endTime,
    columns,
    rows,
    maxRows,
    renderType,
  } = componentProps;

  const isTextArea = componentType === QUESTION_TYPE.TextArea;
  const isNumberPicker = componentType === QUESTION_TYPE.NumberPicker;
  const isSelect =
    componentType === QUESTION_TYPE.Checkbox ||
    componentType === QUESTION_TYPE.Radio;

  const isDatePicker = componentType === QUESTION_TYPE.DatePicker;

  const isArrayTable = componentType === QUESTION_TYPE.ArrayTable;

  const isFixedTable = componentType === QUESTION_TYPE.FixedTable;

  const editQuestion = (
    questionIns: Record<string, any>,
    val?: Record<string, any>,
  ) => {
    setQuestion({ ...questionIns, ...val });
  };

  const onQuestionTypeChange = (type: string) => {
    const questionJson: Record<string, any> = {
      'x-component': type,
    };
    switch (type) {
      case QUESTION_TYPE.Radio:
      case QUESTION_TYPE.Checkbox:
        Object.assign(questionJson, {
          enum: [
            {
              label: '选项1',
              value: nanoid(),
              fill: false,
            },
            {
              label: '选项2',
              value: nanoid(),
              fill: false,
            },
          ],
          'x-component-props': {
            renderType: 'display',
          },
          'x-reactions': undefined,
          formula: undefined,
        });
        break;
      case QUESTION_TYPE.ArrayTable:
      case QUESTION_TYPE.FixedTable:
        Object.assign(questionJson, {
          'x-component-props': {
            renderType: 'table',
            rows:
              type === QUESTION_TYPE.FixedTable
                ? [{ id: nanoid(), title: '行标题' }]
                : undefined,
            columns: [
              {
                id: nanoid(),
                title: '列标题',
                schema: {
                  type: 'string',
                  'x-component': QUESTION_TYPE.TextArea,
                  'x-component-props': {},
                },
              },
            ],
          },
          'x-reactions': undefined,
          formula: undefined,
        });
        break;
      default:
        Object.assign(questionJson, {
          'x-component-props': {},
        });
        break;
    }
    editQuestion(question, questionJson);
  };

  const deleteOption = (optionKey: string) => {
    editQuestion(question, {
      enum: (options || []).filter(
        (option: { value: string; label: string }) => {
          return option.value !== optionKey;
        },
      ),
    });
  };

  const addColumn = () => {
    editQuestion(question, {
      'x-component-props': {
        ...componentProps,
        columns: [
          ...(columns || []),
          {
            id: nanoid(),
            title: `列标题`,
            schema: {
              type: 'string',
              'x-component': QUESTION_TYPE.TextArea,
              'x-component-props': {},
            },
          },
        ],
      },
    });
  };

  const deleteColumn = (columnId: string) => {
    editQuestion(question, {
      'x-component-props': {
        ...componentProps,
        columns: columns.filter(({ id }: { id: string }) => {
          return id !== columnId;
        }),
      },
    });
  };

  const editQuestionRefProp = (
    inst: Record<string, any>,
    val: Record<string, any>,
  ) => {
    Object.assign(inst, val);
    editQuestion(question);
  };

  const addRow = () => {
    editQuestion(question, {
      'x-component-props': {
        ...componentProps,
        rows: [
          ...(rows || []),
          {
            id: nanoid(),
            title: '行标题',
          },
        ],
      },
    });
  };

  const deleteRow = (rowId: string) => {
    editQuestion(question, {
      'x-component-props': {
        ...componentProps,
        rows: rows.filter(({ id }: { id: string }) => {
          return id !== rowId;
        }),
      },
    });
  };

  const closeLogicDrawer = () => {
    setLogicDrawerProps({
      open: false,
      instance: {},
      type: '',
      title: '',
    });
  };

  const openLogicDrawer = (params: {
    instance: any;
    type: string;
    title: string;
    hasExtraInfo?: boolean;
  }) => {
    const { instance, type, title, hasExtraInfo } = params;
    setLogicDrawerProps({
      open: true,
      instance,
      type,
      title,
      hasExtraInfo,
    });
  };

  const onLogicDrawerConfirm = (logics: any[]) => {
    const { type } = logicDrawerProps;

    if (type === 'question') {
      editQuestion(question, {
        logic: logics[0],
      });
    } else if (type === 'options') {
      editQuestion(question, {
        enum: (options as any[]).map((option, optIndex) => {
          return {
            ...option,
            logic: logics[optIndex],
          };
        }),
      });
    } else if (type === 'rows') {
      editQuestion(question, {
        'x-component-props': {
          ...componentProps,
          rows: (rows as any[]).map((row, rowIndex) => {
            return {
              ...row,
              logic: logics[rowIndex],
            };
          }),
        },
      });
    } else if (type === 'columns') {
      editQuestion(question, {
        'x-component-props': {
          ...componentProps,
          columns: (columns as any[]).map((column, columnIndex) => {
            return {
              ...column,
              logic: logics[columnIndex],
            };
          }),
        },
      });
    }

    closeLogicDrawer();
  };

  const closeColumnDisableDrawer = () => {
    setColumnDisableDrawerProps({
      open: false,
      instance: {},
      type: '',
      title: '',
    });
  };

  const onColumnDisableDrawerConfirm = (logics: any[]) => {
    editQuestion(question, {
      'x-component-props': {
        ...componentProps,
        columns: (columns as any[]).map((column, columnIndex) => {
          return {
            ...column,
            disableLogic: logics[columnIndex],
          };
        }),
      },
    });

    closeColumnDisableDrawer();
  };

  const closeFormulaDrawer = () => {
    setFormulaDrawerOpen(false);
  };

  const openFormulaDrawer = () => {
    setFormulaDrawerOpen(true);
  };

  const onFormulaDrawerConfirm = (data: { formula: any; reactions: any }) => {
    editQuestion(question, {
      formula: data.formula,
      'x-reactions': data.reactions,
    });
    closeFormulaDrawer();
  };

  const dispatchUpdateCategoryEvent = useMemo(
    () => debounce(() => window.dispatchEvent(evt), 500),
    [],
  );

  useEffect(() => {
    Object.assign(propsQuestion, {
      newQuestion: question,
    });

    if (updateFlagRef.current) {
      dispatchUpdateCategoryEvent();
    } else {
      updateFlagRef.current = true;
    }
  }, [question]);

  return (
    <div className={styles.questionContent}>
      <OptionModal
        open={optionModalOpen}
        onConfirm={optionList => {
          editQuestion(question, { enum: [...(options || []), ...optionList] });
          setOptionModalOpen(false);
        }}
        onCancel={() => setOptionModalOpen(false)}
      />
      <ColumnPropertyModal
        open={columnPropModalOpen}
        groupId={groupId}
        questionId={questionId}
        jsonSchemaRef={jsonSchemaRef}
        columns={currColumns}
        onCancel={() => {
          setColumnPropModalOpen(false);
          setCurrColumns(null);
        }}
        onConfirm={newColumns => {
          editQuestion(question, {
            'x-component-props': {
              ...componentProps,
              columns: newColumns,
            },
          });
          setColumnPropModalOpen(false);
          setCurrColumns(null);
        }}
      />
      <LogicDrawer
        {...omit(logicDrawerProps, 'type')}
        groupId={groupId}
        questionId={questionId}
        businessOptions={businessOptions}
        otherContentOptions={otherContentOptions}
        jsonSchemaRef={jsonSchemaRef}
        onCancel={closeLogicDrawer}
        onConfirm={onLogicDrawerConfirm}
      />
      <TableColumnDisableDrawer
        {...omit(columnDisableProps, 'type')}
        onCancel={closeColumnDisableDrawer}
        onConfirm={onColumnDisableDrawerConfirm}
      />
      <FormulaDrawer
        open={formulaDrawerOpen}
        formula={formula}
        formulaOptions={[
          { label: '计算公式', value: 'formula' },
          { label: 'AI预生成', value: 'AI' },
        ]}
        groupId={groupId}
        questionId={questionId}
        jsonSchemaRef={jsonSchemaRef}
        onCancel={closeFormulaDrawer}
        onConfirm={onFormulaDrawerConfirm}
      />
      <div className={styles.questionInfo} id={`ques-${questionId}`}>
        <Input
          className={styles.numberInput}
          value={questionNum}
          maxLength={100}
          placeholder='编号'
          onChange={e =>
            editQuestion(question, {
              'x-num': e.target.value,
            })
          }
        />

        <Input
          className={styles.questionTitleInput}
          value={questionTitle}
          placeholder='标题'
          maxLength={300}
          onChange={e => {
            editQuestion(question, {
              title: e.target.value,
            });
          }}
        />
        <Select
          className={styles.typeSelect}
          value={componentType}
          options={questionTypeList}
          onChange={type => onQuestionTypeChange(type)}
        />
        <Input
          className={styles.infoInput}
          value={questionDescription}
          maxLength={300}
          placeholder='请输入题目说明（选填）'
          onChange={e =>
            editQuestion(question, {
              description: e.target.value,
            })
          }
        />
        <div className={styles.questionExtraContent}>
          {isTextArea && (
            <>
              <InputNumber
                className={styles.questionExtraInput}
                value={minLength}
                controls={false}
                precision={0}
                max={99999}
                min={0}
                placeholder='最小数字'
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      minLength: val,
                    },
                  });
                }}
              />
              <InputNumber
                className={styles.questionExtraInput}
                value={maxLength}
                controls={false}
                precision={0}
                max={99999}
                min={0}
                placeholder='最大数字'
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      maxLength: val,
                    },
                  });
                }}
              />
            </>
          )}
          {isNumberPicker && (
            <>
              <InputNumber
                className={styles.questionExtraInput}
                value={min}
                controls={false}
                precision={0}
                max={999999999999}
                // min={0}
                placeholder='最小数值'
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      min: val,
                    },
                  });
                }}
              />
              <InputNumber
                className={styles.questionExtraInput}
                value={max}
                controls={false}
                precision={0}
                max={999999999999}
                // min={0}
                placeholder='最大数字'
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      max: val,
                    },
                  });
                }}
              />
              <InputNumber
                className={styles.questionExtraInput}
                value={precision}
                controls={false}
                precision={0}
                max={10}
                min={0}
                placeholder='小数位'
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      precision: val,
                    },
                  });
                }}
              />
            </>
          )}
          {isSelect && (
            <div>
              {(options || []).map(
                (option: { value: string; label: string; fill: boolean }) => {
                  const { value, label, fill } = option;

                  return (
                    <div className={styles.questionOption} key={value}>
                      {options?.length > 1 && (
                        <MinusCircleOutlined
                          className={classNames(styles.deleteIcon)}
                          onClick={() => deleteOption(value)}
                        />
                      )}
                      <Input
                        className={styles.questionOptionInput}
                        value={label}
                        onChange={e =>
                          editQuestionRefProp(option, { label: e.target.value })
                        }
                      />
                      <Checkbox
                        checked={!!fill}
                        onChange={e =>
                          editQuestionRefProp(option, {
                            fill: e.target.checked,
                          })
                        }
                      >
                        填空
                      </Checkbox>
                    </div>
                  );
                },
              )}
              <div
                className={classNames(styles.addBtn, styles.optionBtn)}
                onClick={() => setOptionModalOpen(true)}
              >
                <PlusSquareOutlined className={styles.addIcon} />
                <span>添加选项</span>
              </div>
              <div
                className={classNames(styles.addBtn, styles.optionBtn)}
                onClick={() =>
                  openLogicDrawer({
                    instance: options,
                    title: '选项逻辑',
                    type: 'options',
                  })
                }
              >
                <SettingOutlined className={styles.addIcon} />
                <span>选项逻辑设置</span>
              </div>
              <div>
                <Form.Item label='渲染方式'>
                  <Radio.Group
                    value={renderType}
                    onChange={e => {
                      editQuestion(question, {
                        'x-component-props': {
                          ...componentProps,
                          renderType: e.target.value,
                        },
                      });
                    }}
                  >
                    <Radio value='display'>平铺</Radio>
                    <Radio value='select'>下拉选择</Radio>
                  </Radio.Group>
                </Form.Item>
              </div>
            </div>
          )}
          {isDatePicker && (
            <>
              <DatePicker
                className={styles.questionExtraInput}
                placeholder='起始日期'
                allowClear={false}
                value={isNil(startTime) ? undefined : moment(startTime)}
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      startTime: moment(val).format('YYYY-MM-DD'),
                    },
                  });
                }}
              />
              <DatePicker
                className={styles.questionExtraInput}
                placeholder='结束日期'
                allowClear={false}
                value={isNil(endTime) ? undefined : moment(endTime)}
                onChange={val => {
                  editQuestion(question, {
                    'x-component-props': {
                      ...componentProps,
                      endTime: moment(val).format('YYYY-MM-DD'),
                    },
                  });
                }}
              />
            </>
          )}
          {(isArrayTable || isFixedTable) && (
            <>
              <div className={styles.columnOperate}>
                {isFixedTable && (
                  <div
                    className={styles.columnOperateBtn}
                    onClick={() => addRow()}
                  >
                    <PlusOutlined className={styles.columnOperateIcon} />
                    <span>添加行</span>
                  </div>
                )}
                <div
                  className={styles.columnOperateBtn}
                  onClick={() => addColumn()}
                >
                  <PlusOutlined className={styles.columnOperateIcon} />
                  <span>添加列</span>
                </div>
                {isFixedTable && (
                  <div
                    className={styles.columnOperateBtn}
                    onClick={() => {
                      openLogicDrawer({
                        instance: rows,
                        type: 'rows',
                        title: '行逻辑',
                      });
                    }}
                  >
                    <SettingOutlined className={styles.columnOperateIcon} />
                    <span>行逻辑设置</span>
                  </div>
                )}
                <div
                  className={styles.columnOperateBtn}
                  onClick={() => {
                    openLogicDrawer({
                      instance: columns,
                      type: 'columns',
                      title: '列逻辑',
                      hasExtraInfo: true,
                    });
                  }}
                >
                  <SettingOutlined className={styles.columnOperateIcon} />
                  <span>列逻辑设置</span>
                </div>
                <div
                  className={styles.columnOperateBtn}
                  onClick={() => {
                    setColumnDisableDrawerProps({
                      open: true,
                      instance: columns,
                      type: 'columns',
                      title: '不适用列逻辑',
                      hasExtraInfo: true,
                    });
                  }}
                >
                  <SettingOutlined className={styles.columnOperateIcon} />
                  <span>不适用列逻辑</span>
                </div>
                <div
                  className={styles.columnOperateBtn}
                  onClick={() => {
                    setColumnPropModalOpen(true);
                    setCurrColumns(columns);
                  }}
                >
                  <SettingOutlined className={styles.columnOperateIcon} />
                  <span>列属性设置</span>
                </div>
              </div>
              <div className={styles.questionTable}>
                <Table
                  rowKey='id'
                  bordered
                  pagination={false}
                  style={{ width: '728px' }}
                  scroll={{ x: 700 }}
                  columns={[
                    ...(isFixedTable
                      ? [
                          {
                            title: '',
                            fixed: 'left',
                            width: 300,
                            render: (_: string, row: Record<string, any>) => {
                              return (
                                <div className={styles.tableRow}>
                                  {rows.length > 1 && (
                                    <MinusCircleOutlined
                                      className={classNames(styles.deleteIcon)}
                                      onClick={() => deleteRow(row.id)}
                                    />
                                  )}
                                  <Input
                                    className={styles.tableRowTitleInput}
                                    value={row.title}
                                    placeholder='行标题'
                                    onChange={e => {
                                      editQuestionRefProp(row, {
                                        title: e.target.value,
                                      });
                                    }}
                                  />
                                  <Checkbox
                                    checked={!!row.isSummary}
                                    onChange={e => {
                                      editQuestionRefProp(row, {
                                        isSummary: e.target.checked,
                                      });
                                    }}
                                  >
                                    汇总
                                  </Checkbox>
                                </div>
                              );
                            },
                          },
                        ]
                      : []),
                    ...columns.map(
                      (column: Record<string, any>, columnIndex: number) => {
                        const { title, id } = column;
                        const fixed = columnIndex === 0 ? 'left' : false;
                        return {
                          dataIndex: id,
                          fixed: isFixedTable ? false : fixed,
                          width: 180,
                          title: (
                            <div className={styles.questionTableColumn}>
                              <Input
                                value={title}
                                maxLength={100}
                                placeholder='列标题'
                                onChange={e =>
                                  editQuestionRefProp(column, {
                                    title: e.target.value,
                                  })
                                }
                              />
                              {columns.length > 1 && (
                                <div
                                  className={styles.deleteColumnBtn}
                                  onClick={() => deleteColumn(id)}
                                >
                                  <img alt='' src={deleteIcon} />
                                </div>
                              )}
                            </div>
                          ),
                        };
                      },
                    ),
                  ]}
                  dataSource={isFixedTable ? rows : [{ id: nanoid() }]}
                />
              </div>
              {isArrayTable && (
                <InputNumber
                  className={styles.questionExtraInput}
                  min={1}
                  precision={0}
                  controls={false}
                  placeholder='最大行数'
                  value={maxRows}
                  onChange={val => {
                    editQuestion(question, {
                      'x-component-props': {
                        ...componentProps,
                        maxRows: val,
                      },
                    });
                  }}
                />
              )}
              <div>
                <Form.Item label='渲染方式'>
                  <Radio.Group
                    value={renderType}
                    onChange={e => {
                      editQuestion(question, {
                        'x-component-props': {
                          ...componentProps,
                          renderType: e.target.value,
                        },
                      });
                    }}
                  >
                    <Radio value='table'>表格</Radio>
                    <Radio value='row'>换行展示</Radio>
                  </Radio.Group>
                </Form.Item>
              </div>
            </>
          )}
        </div>
        <div
          className={classNames(styles.addContent, styles.questionAddContent)}
        >
          <div className={styles.addBtn} onClick={() => addQuestion(index)}>
            <PlusCircleFilled className={styles.addIcon} />
            <span>在下方添加题目</span>
          </div>
          <div>
            <Checkbox
              checked={!!required}
              onChange={e =>
                editQuestion(question, {
                  required: e.target.checked,
                })
              }
            >
              必填
            </Checkbox>
          </div>
        </div>
      </div>
      <div className={styles.questionOperate}>
        <div
          className={styles.operateBtn}
          onClick={() => deleteQuestion(questionId)}
        >
          <img alt='' src={deleteIcon} />
          <span className={styles.operateText}>删除</span>
        </div>
        <div
          className={styles.operateBtn}
          onClick={() =>
            openLogicDrawer({
              instance: question,
              type: 'question',
              title: '题目逻辑',
              hasExtraInfo: true,
            })
          }
        >
          <img alt='' src={logicIcon} />
          <span className={styles.operateText}>逻辑</span>
        </div>
        {(isTextArea || isNumberPicker || isDatePicker) && (
          <div className={styles.operateBtn} onClick={openFormulaDrawer}>
            <img alt='' src={formulaIcon} />
            <span className={styles.operateText}>公式</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(Question);
