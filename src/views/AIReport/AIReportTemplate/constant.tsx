export const QUESTION_TYPE = {
  TextArea: 'TextArea',
  NumberPicker: 'NumberPicker',
  Radio: 'Radio',
  Checkbox: 'Checkbox',
  DatePicker: 'DatePicker',
  ArrayTable: 'ArrayTable',
  FixedTable: 'FixedTable',
};

export const QUESTION_TYPE_LABEL = {
  [QUESTION_TYPE.Radio]: '单选题',
  [QUESTION_TYPE.Checkbox]: '多选题',
  [QUESTION_TYPE.NumberPicker]: '数值',
  [QUESTION_TYPE.TextArea]: '文本',
  [QUESTION_TYPE.DatePicker]: '日期',
  [QUESTION_TYPE.ArrayTable]: '添加行表格',
  [QUESTION_TYPE.FixedTable]: '固定行表格',
};

export const questionTypeList = Object.keys(QUESTION_TYPE).map(key => {
  return {
    value: key,
    label: QUESTION_TYPE_LABEL[key],
  };
});

export const textAreaComponentProps = {};

export const numberPickerComponentProps = {};
