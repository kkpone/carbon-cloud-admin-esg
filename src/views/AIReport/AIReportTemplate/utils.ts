/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { customAlphabet } from 'nanoid';
import { QUESTION_TYPE } from './constant';

export const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz', 10);

export const filterPrevQuestions = (params: {
  jsonSchema: any[];
  groupId: string;
  questionId?: string;
}) => {
  const { jsonSchema, groupId, questionId } = params;
  const opts: any[] = [];
  for (let i = 0; i < jsonSchema.length; i += 1) {
    const schema = jsonSchema[i];
    const group = schema.newJsonSchema || schema;
    const gId = group['x-designable-id'];
    const groupNum = group['x-num'];
    const questions = group.properties;

    if (gId === groupId && !questionId) {
      break;
    }

    const pushGroup = {
      id: gId,
      label: groupNum,
      path: [gId],
      children: [] as any[],
    };

    for (let j = 0; j < questions.length; j += 1) {
      const question = questions[j].newQuestion || questions[j];
      const qId = question['x-designable-id'];
      const questionType = question['x-component'];
      const questionNum = question['x-num'];

      if (
        questionType === QUESTION_TYPE.Radio ||
        questionType === QUESTION_TYPE.Checkbox
      ) {
        pushGroup.children.push({
          id: qId,
          label: questionNum,
          path: [gId, qId],
          options: question.enum,
        });
      }
      if (
        questionType === QUESTION_TYPE.FixedTable &&
        question['x-component-props'].columns.some((col: any) =>
          [QUESTION_TYPE.Radio, QUESTION_TYPE.Checkbox].includes(
            col.schema['x-component'],
          ),
        )
      ) {
        const { columns, rows } = question['x-component-props'];
        pushGroup.children.push({
          id: qId,
          label: questionNum,
          path: [gId, qId],
          children: rows.map((row: any) => {
            const { id: rowId, title: rowTitle } = row;

            return {
              id: rowId,
              // label: `${questionNum}/${rowTitle}`,
              label: rowTitle,
              path: [gId, qId, rowId],
              children: columns
                .filter(
                  (col: any) =>
                    col.schema['x-component'] === QUESTION_TYPE.Radio ||
                    col.schema['x-component'] === QUESTION_TYPE.Checkbox,
                )
                .map((col: any) => {
                  const { id: colId, title: colTitle } = col;
                  return {
                    id: colId,
                    // label: `${questionNum}/${rowTitle}/${colTitle}`,
                    label: colTitle,
                    path: [gId, qId, rowId, colId],
                    options: col.schema.enum,
                  };
                }),
            };
          }),
        });
      }

      if (qId === questionId) {
        break;
      }
    }

    if (pushGroup.children.length > 0) {
      opts.push(pushGroup);
    }

    if (gId === groupId) {
      break;
    }
  }

  return opts;
};

export const filterPrevFormulaQuestions = (params: {
  jsonSchema: any[];
  groupId: string;
  questionId: string;
}) => {
  const { jsonSchema, groupId, questionId } = params;
  const opts: any[] = [];

  for (let i = 0; i < jsonSchema.length; i += 1) {
    const schema = jsonSchema[i];
    const group = schema.newJsonSchema || schema;
    const gId = group['x-designable-id'];
    const questions = group.properties;

    if (gId === groupId && !questionId) {
      break;
    }

    const pushGroup = {
      id: gId,
      key: gId,
      path: [gId],
      label: group['x-num'],
      children: [] as any[],
    };

    for (let j = 0; j < questions.length; j += 1) {
      const question = questions[j].newQuestion || questions[j];
      const qId = question['x-designable-id'];
      const questionType = question['x-component'];

      if (qId === questionId) {
        break;
      }

      if (
        questionType === QUESTION_TYPE.TextArea ||
        questionType === QUESTION_TYPE.NumberPicker ||
        questionType === QUESTION_TYPE.DatePicker
      ) {
        pushGroup.children.push({
          id: qId,
          key: qId,
          path: [gId, qId],
          label: question['x-num'],
        });
      }
    }

    if (pushGroup.children.length > 0) {
      opts.push(pushGroup);
    }

    if (gId === groupId) {
      break;
    }
  }

  return opts;
};
