import { Field } from '@formily/core';
import { ISchema } from '@formily/react';
import { initFormilyInput } from '@/utils/formily/util';
import moment, { Moment } from 'moment';
import { ValueOf } from 'type-fest';

import { ACCOUNT_WAY } from '../type';

import { CERTIFYPROJECTTYPE_LABEL } from '../const';

// 生成项目ID
export const useProjectNoReaction = () => async (field: Field) => {
  function generateAuthCode() {
    // 获取当前日期，并格式化为YYYYMMDD
    const currentDate = new Date();
    const year = currentDate.getFullYear().toString().padStart(4, '0');
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
    const day = currentDate.getDate().toString().padStart(2, '0');
    const formattedDate = `${year}${month}${day}`;

    // 生成6位随机数
    const randomNumber = Math.floor(100000 + Math.random() * 900000).toString();

    // 拼接字符串
    const authCode = `RZ${formattedDate}${randomNumber}`;

    return authCode;
  }
  const code = generateAuthCode();

  field.setState({
    value: code,
  });
};

export const baseSchema: () => ISchema = () => ({
  type: 'object',
  properties: {
    grid: {
      type: 'void',
      'x-component': 'FormGrid',
      'x-component-props': {
        maxColumns: 3,
        columnGap: 24,
        rowGap: 2,
        colWrap: true,
      },
      properties: {
        authType: {
          type: 'string',
          'x-decorator': 'FormItem',
          'x-decorator-props': {
            label: I18N.Certification.pleaseSelectAuthentication,
            gridSpan: 3,
            asterisk: true,
          },
          'x-component': 'RadioGroup',
          required: true,
          'x-component-props': {
            placeholder: I18N.Certification.pleaseSelectAuthentication,
            options: Object.keys(CERTIFYPROJECTTYPE_LABEL).map(v => ({
              label: CERTIFYPROJECTTYPE_LABEL[v],
              value: Number(v),
            })),
          },
        },
        projectName: {
          type: 'string',
          ...initFormilyInput(I18N.carbonNeutral.entryName, true),
          'x-validator': [
            (value: unknown) =>
              typeof value === 'string' && value.length > 100
                ? I18N.Certification.noMoreThanCharacters
                : '',
          ],
          'x-decorator-props': {
            asterisk: true,
          },
        },
        projectNo: {
          type: 'string',
          ...initFormilyInput(I18N.Certification.projectId, true),
          'x-read-pretty': true,
          'x-reactions': '{{useProjectNoReaction($form)}}',
        },
      },
    },
  },
});
export const uploadSchema: () => ISchema = () => ({
  type: 'object',
  properties: {
    grid: {
      type: 'void',
      'x-component': 'FormGrid',
      'x-component-props': {
        maxColumns: 3,
        columnGap: 24,
        rowGap: 2,
        colWrap: true,
      },
      properties: {
        fileList: {
          type: 'string',
          'x-component': 'FormlilyUpload',
          'x-component-props': {
            accept:
              '.pdf, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .zip, .rar',
            maxCount: 10,
            maxSize: 10,
          },
        },
      },
    },
  },
});

export const accountingSchema = (accountWay: ValueOf<typeof ACCOUNT_WAY>) => {
  let periodISchema: ISchema = {};
  if (accountWay === ACCOUNT_WAY.CALENDAR_YEAR) {
    periodISchema = {
      type: 'string',
      title: I18N.carbonFootprint.accountingCycle,
      'x-decorator': 'FormItem',
      'x-decorator-props': {
        asterisk: true,
      },
      'x-component': 'DatePicker',
      'x-component-props': {
        picker: 'year',
        disabledDate: (date: Moment) =>
          moment(date.format('YYYY')).isAfter(moment(moment().format('YYYY'))),
      },
      required: true,
    };
  } else if (accountWay === ACCOUNT_WAY.FINANCIAL_YEAR) {
    periodISchema = {
      type: 'string',
      title: I18N.carbonFootprint.accountingCycle,
      'x-decorator': 'FormItem',
      'x-decorator-props': {
        asterisk: true,
      },
      'x-component': 'Select',
      required: true,
    };
  }
  return {
    type: 'object',
    properties: {
      grid: {
        type: 'void',
        'x-component': 'FormGrid',
        'x-component-props': {
          // maxColumns: 3,

          minColumns: 3,
          maxWidth: '33%',
          columnGap: 24,
          rowGap: 2,
          colWrap: true,
        },
        properties: {
          period: periodISchema,
          orgId: {
            type: 'string',
            'x-component': 'Cascader',
            title: I18N.enterpriseCarbonAccount2.accountingOrganization,
            'x-decorator': 'FormItem',
            'x-decorator-props': {
              asterisk: true,
            },
            required: true,
            'x-component-props': {
              checkable: true,
              fieldNames: { value: 'id', label: 'name' },
              changeOnSelect: true,
              expandTrigger: 'hover',
            },
          },
        },
      },
    },
  } as ISchema;
};
