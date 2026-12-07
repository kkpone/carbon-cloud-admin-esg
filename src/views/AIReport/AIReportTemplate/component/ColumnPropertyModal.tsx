/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  MinusCircleOutlined,
  PlusSquareOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {
  Checkbox,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Table,
  TableColumnsType,
} from 'antd';
import classNames from 'classnames';
import moment from 'dayjs';
import { isNil, omit } from 'lodash-es';
import { FC, useEffect, useState } from 'react';

import FormulaDrawer from './FormulaDrawer';
import LogicDrawer from './LogicDrawer';
import OptionModal from './OptionModal';
import { QUESTION_TYPE, questionTypeList } from '../constant';
import styles from '../index.module.less';
import { nanoid } from '../utils';

type ColumnPropertyModalProps = {
  open: boolean;
  columns: Record<string, any>[] | null;
  jsonSchemaRef: { current: any[] };
  groupId: string;
  questionId: string;
  onCancel: () => void;
  onConfirm: (columns: Record<string, any>[]) => void;
};

const ColumnPropertyModal: FC<ColumnPropertyModalProps> = ({
  open,
  columns: propColumns,
  jsonSchemaRef,
  groupId,
  questionId,
  onConfirm,
  onCancel,
}) => {
  const [columns, setColumns] = useState<Record<string, any>[]>([]);

  const [currColumn, setCurrColumn] = useState<Record<string, any> | null>();

  const [optionModalOpen, setOptionModalOpen] = useState(false);

  const [logicDrawerProps, setLogicDrawerProps] = useState<{
    open: boolean;
    column: any;
    instance: any;
  }>({
    open: false,
    column: {},
    instance: {},
  });

  const [formulaDrawerProps, setFormulaDrawerProps] = useState<{
    open: boolean;
    column: any;
    questionOptions: any[];
  }>({ open: false, questionOptions: [], column: {} });

  const openLogicDrawer = (params: { column: any; instance: any }) => {
    const { column, instance } = params;
    setLogicDrawerProps({
      open: true,
      column,
      instance,
    });
  };

  const closeLogicDrawer = () => {
    setLogicDrawerProps({
      open: false,
      column: {},
      instance: {},
    });
  };

  const editColumn = (
    column: Record<string, any>,
    val: Record<string, any>,
  ) => {
    Object.assign(column, val);
    setColumns([...columns]);
  };

  const editColumnOption = (
    column: Record<string, any>,
    optionKey: string,
    val: Record<string, any>,
  ) => {
    editColumn(column, {
      schema: {
        ...column.schema,
        enum: (column.schema.enum as any[]).map(option => {
          return {
            ...option,
            ...(option.value === optionKey ? val : {}),
          };
        }),
      },
    });
  };

  const editColumnOptionLogic = (logics: any[]) => {
    const { column } = logicDrawerProps;
    editColumn(column, {
      schema: {
        ...column.schema,
        enum: (column.schema.enum as any[]).map((option, logicIndex) => {
          return {
            ...option,
            logic: logics[logicIndex],
          };
        }),
      },
    });
    closeLogicDrawer();
  };

  const deleteOption = (column: Record<string, any>, optionKey: string) => {
    editColumn(column, {
      schema: {
        ...column.schema,
        enum: (column.schema.enum || [] || []).filter(
          (option: { value: string; label: string }) => {
            return option.value !== optionKey;
          },
        ),
      },
    });
  };

  const onColumnTypeChange = (column: Record<string, any>, type: string) => {
    const columnJsonSchema: Record<string, any> = {
      'x-component': type,
    };
    switch (type) {
      case QUESTION_TYPE.Radio:
      case QUESTION_TYPE.Checkbox:
        Object.assign(columnJsonSchema, {
          'x-component-props': {
            renderType: 'display',
          },
          'x-reactions': undefined,
          formula: undefined,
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
        });
        break;
      default:
        Object.assign(columnJsonSchema, {
          'x-component-props': {},
        });
        break;
    }
    editColumn(column, { schema: { ...column.schema, ...columnJsonSchema } });
  };

  const closeFormulaDrawer = () => {
    setFormulaDrawerProps({
      open: false,
      questionOptions: [],
      column: {},
    });
  };

  const editColumnFormula = (data: { formula: any; reactions: any }) => {
    const { column } = formulaDrawerProps;
    const { formula, reactions } = data;
    editColumn(column, {
      schema: {
        ...column.schema,
        formula,
        'x-reactions': reactions,
      },
    });
    closeFormulaDrawer();
  };

  const tableColumns: TableColumnsType<any> = [
    {
      dataIndex: 'title',
      title: '标题',
      width: 192,
      render: (_, column) => {
        const { title } = column;
        return (
          <Input
            value={title}
            placeholder='标题'
            onChange={e => editColumn(column, { title: e.target.value })}
          />
        );
      },
    },
    {
      dataIndex: 'x-component',
      title: '类型',
      width: 144,
      render: (_, column) => {
        const { schema } = column;

        return (
          <Select
            style={{ width: '100%' }}
            options={questionTypeList.slice(0, 5)}
            value={schema['x-component']}
            onChange={type => onColumnTypeChange(column, type)}
          />
        );
      },
    },
    {
      dataIndex: 'setting',
      title: '属性设置',
      width: 604,
      render: (_, column) => {
        const columnSchema = column.schema;
        const { enum: options } = columnSchema;
        const componentType = columnSchema['x-component'];
        const componentProps = columnSchema['x-component-props'] || {};
        const {
          maxLength,
          minLength,
          max,
          min,
          precision,
          startTime,
          endTime,
          renderType,
        } = componentProps;

        const isTextArea = componentType === QUESTION_TYPE.TextArea;
        const isNumberPicker = componentType === QUESTION_TYPE.NumberPicker;
        const isSelect =
          componentType === QUESTION_TYPE.Checkbox ||
          componentType === QUESTION_TYPE.Radio;

        const isDatePicker = componentType === QUESTION_TYPE.DatePicker;

        return (
          <>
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          minLength: val,
                        },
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          maxLength: val,
                        },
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          min: val,
                        },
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          max: val,
                        },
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          precision: val,
                        },
                      },
                    });
                  }}
                />
              </>
            )}
            {isDatePicker && (
              <>
                <DatePicker
                  className={styles.questionExtraInput}
                  placeholder='起始日期'
                  allowClear={false}
                  value={isNil(startTime) ? undefined : moment(startTime)}
                  onChange={val => {
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          startTime: moment(val).format('YYYY-MM-DD'),
                        },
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
                    editColumn(column, {
                      schema: {
                        ...columnSchema,
                        'x-component-props': {
                          ...componentProps,
                          endTime: moment(val).format('YYYY-MM-DD'),
                        },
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
                            onClick={() => deleteOption(column, value)}
                          />
                        )}
                        <Input
                          className={styles.questionOptionInput}
                          value={label}
                          onChange={e =>
                            editColumnOption(column, value, {
                              label: e.target.value,
                            })
                          }
                        />
                        <Checkbox
                          checked={!!fill}
                          onChange={e =>
                            editColumnOption(column, value, {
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
                  onClick={() => {
                    setOptionModalOpen(true);
                    setCurrColumn(column);
                  }}
                >
                  <PlusSquareOutlined className={styles.addIcon} />
                  <span>添加选项</span>
                </div>
                <div
                  className={classNames(styles.addBtn, styles.optionBtn)}
                  onClick={() =>
                    openLogicDrawer({
                      instance: options,
                      column,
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
                        editColumn(column, {
                          schema: {
                            ...columnSchema,
                            'x-component-props': {
                              ...componentProps,
                              renderType: e.target.value,
                            },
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
          </>
        );
      },
    },
    {
      dataIndex: 'operate',
      title: '操作',
      width: 176,
      render: (_, column) => {
        return (
          <>
            <div
              className={styles.tableBtn}
              onClick={() =>
                setColumns(columns.filter(c => c.id !== column.id))
              }
            >
              删除
            </div>
            {[
              QUESTION_TYPE.TextArea,
              QUESTION_TYPE.DatePicker,
              QUESTION_TYPE.NumberPicker,
            ].includes(column.schema['x-component']) && (
              <div
                className={styles.tableBtn}
                onClick={() => {
                  setFormulaDrawerProps({
                    open: true,
                    column,
                    questionOptions: columns.filter(
                      c =>
                        [
                          QUESTION_TYPE.TextArea,
                          QUESTION_TYPE.DatePicker,
                          QUESTION_TYPE.NumberPicker,
                        ].includes(c.schema['x-component']) &&
                        c.id !== column.id,
                    ),
                  });
                }}
              >
                公式
              </div>
            )}
          </>
        );
      },
    },
  ];

  useEffect(() => {
    setColumns((propColumns || []).map(column => ({ ...column })));
  }, [propColumns]);

  return (
    <Modal
      title='设置列属性'
      width={1140}
      open={open}
      keyboard={!(logicDrawerProps.open || formulaDrawerProps.open)}
      onOk={() => {
        onConfirm(columns);
      }}
      onCancel={onCancel}
    >
      <FormulaDrawer
        {...omit(formulaDrawerProps, 'column')}
        formula={formulaDrawerProps.column.schema?.formula}
        formulaOptions={[{ value: 'formula', label: '公式计算' }]}
        jsonSchemaRef={jsonSchemaRef}
        groupId={groupId}
        questionId={questionId}
        onConfirm={editColumnFormula}
        onCancel={closeFormulaDrawer}
      />
      <OptionModal
        open={optionModalOpen}
        onCancel={() => {
          setOptionModalOpen(false);
          setCurrColumn(null);
        }}
        onConfirm={optionList => {
          if (currColumn) {
            editColumn(currColumn, {
              schema: {
                ...currColumn.schema,
                enum: [...(currColumn.schema.enum || []), ...optionList],
              },
            });
          }
          setOptionModalOpen(false);
          setCurrColumn(null);
        }}
      />
      <LogicDrawer
        title='选项逻辑'
        {...omit(logicDrawerProps, 'column')}
        jsonSchemaRef={jsonSchemaRef}
        groupId={groupId}
        questionId={questionId}
        onCancel={closeLogicDrawer}
        onConfirm={editColumnOptionLogic}
      />
      <Table
        rowKey='id'
        bordered
        columns={tableColumns}
        pagination={false}
        dataSource={columns}
      />
    </Modal>
  );
};

export default ColumnPropertyModal;
