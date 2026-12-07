import { ISchema } from '@formily/react';
import { CERTIFYPROJECTTYPE, CERTIFYPROJECTTYPE_LABEL } from '../../const';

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
          title: '认证项目',
          'x-component': 'Radio.Group',
          'x-decorator': 'FormItem',
          'x-component-props': {
            options: Object.keys(CERTIFYPROJECTTYPE_LABEL).map(v => ({
              label: CERTIFYPROJECTTYPE_LABEL[Number(v) as CERTIFYPROJECTTYPE],
              value: Number(v),
            })),
          },
        },
        projectName: {
          type: 'string',
          title: '项目名称',
          'x-component': 'Input',
          'x-decorator': 'FormItem',
        },
        projectNo: {
          type: 'string',
          title: '项目ID',
          'x-component': 'Input',
          'x-decorator': 'FormItem',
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
