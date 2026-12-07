import { ISchema } from '@formily/react';

import { renderFormItemSchema, renderFromGridSchema } from '../../utils';

/**
 * @returns 资讯表单信息
 */
export const schema = (
  onEditorChange: (val: any, type: string) => void,
): ISchema => {
  return {
    type: 'object',
    properties: {
      layout: {
        type: 'void',
        'x-component': 'FormLayout',
        'x-component-props': {
          layout: 'vertical',
        },
        properties: {
          grid: {
            ...renderFromGridSchema({ columns: 2 }),
            properties: {
              title: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Input',
                type: 'string',
                title: '标题',
                required: true,
                'x-component-props': {
                  maxLength: 50,
                  showCount: true,
                },
              }),
              titleOther: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Input',
                type: 'string',
                title: '副标题',
                required: false,
                'x-component-props': {
                  maxLength: 100,
                  showCount: true,
                },
              }),
              titleEn: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Input',
                type: 'string',
                title: '标题-英文',
                required: false,
                'x-component-props': {
                  maxLength: 200,
                  showCount: true,
                },
              }),
              titleOtherEn: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Input',
                type: 'string',
                title: '副标题-英文',
                required: false,
                'x-component-props': {
                  maxLength: 300,
                  showCount: true,
                },
              }),
              articleLabel: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',
                type: 'string',
                title: '文章标签',
                required: true,
                'x-component-props': {
                  mode: 'multiple',
                  showSearch: true,
                  optionFilterProp: 'label',
                  allowClear: true,
                },
                'x-validator': [
                  {
                    validator(value: string | any[]) {
                      if (Array.isArray(value) && value.length > 3) {
                        return '文章标签最多选择3个';
                      }
                      return true;
                    },
                  },
                ],
              }),
              showPage: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',

                type: 'string',
                title: '文章可展示页面',
                required: false,
                'x-component-props': {
                  maxLength: 100,
                  mode: 'multiple',
                  showSearch: true,
                  optionFilterProp: 'label',
                  allowClear: true,
                },
              }),
              contentType: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',
                title: '文章内容分类（报告和其他内容分类不能同时选择）',
                required: true,
                'x-component-props': {
                  mode: 'multiple',
                  showSearch: true,
                  optionFilterProp: 'label',
                  allowClear: true,
                },
                'x-validator': [
                  {
                    validator(value: string | any[]) {
                      if (
                        Array.isArray(value) &&
                        value.length >= 2 &&
                        value.includes('1' || 1)
                      ) {
                        return '报告和其他内容分类不能同时选择';
                      }
                      return true;
                    },
                  },
                ],
              }),
              industry: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',
                title: '文章行业分类',
                required: false,
                'x-component-props': {
                  mode: 'multiple',
                  showSearch: true,
                  optionFilterProp: 'label',
                  allowClear: true,
                },
              }),
              modelType: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',
                title: '模块分类',
                required: true,
                enum: [
                  {
                    label: '普通',
                    value: 1,
                  },
                  {
                    label: '创始人说',
                    value: 2,
                  },
                ],
                'x-component-props': {},
              }),
              isOnline: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Radio.Group',
                title: '是否上线',
                required: true,
                enum: [
                  {
                    label: '否',
                    value: 0,
                  },
                  {
                    label: '是',
                    value: 1,
                  },
                ],
                'x-component-props': {},
              }),
              // langType: renderFormItemSchema({
              //   'x-decorator': 'FormItem',
              //   'x-component': 'Select',
              //   title: '展示语言平台',
              //   required: true,
              //   enum: [
              //     {
              //       label: '全平台',
              //       value: 1,
              //     },
              //     {
              //       label: '中文',
              //       value: 2,
              //     },
              //     {
              //       label: '英文',
              //       value: 3,
              //     },
              //   ],
              //   'x-component-props': {},
              // }),
              auth: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Input',
                title: '作者',
                required: false,
                'x-component-props': {},
              }),
              publishTime: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'DatePicker',
                title: '发布时间',
                required: true,
              }),
              langType: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'Select',
                title: '展示语言平台',
                required: true,
                'x-decorator-props': {
                  gridSpan: 2,
                },
                enum: [
                  {
                    label: '全平台',
                    value: 1,
                  },
                  {
                    label: '中文',
                    value: 2,
                  },
                  {
                    label: '英文',
                    value: 3,
                  },
                ],
                'x-component-props': {
                  style: { width: 200 },
                },
              }),
              tkdTitle: {
                title: 'TKD Title',
                'x-decorator': 'FormItem',
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component': 'Input',
                'x-component-props': {
                  maxLength: 200,
                  showCount: true,
                },
              },
              tkdDescription: {
                title: 'TKD Description',
                'x-decorator': 'FormItem',
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component': 'Input.TextArea',
                'x-component-props': {
                  maxLength: 500,
                  showCount: true,
                },
              },
              tkdKeywords: {
                title: 'TKD Keywords',
                'x-decorator': 'FormItem',
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component': 'Input',
                'x-component-props': {
                  maxLength: 200,
                  showCount: true,
                },
              },
              imageUrl: renderFormItemSchema({
                title: 'PC端图片地址',
                required: true,
                'x-component': 'FormilyPictureCardUpload',
                'x-component-props': {
                  fileType: '.jpg,.JPG,.jpeg,.JPEG,.png,.PNG,.gif,.GIF',
                  maxCount: 1,
                  maxSize: 5,
                },
              }),
              imageUrlH5: renderFormItemSchema({
                'x-decorator': 'FormItem',
                'x-component': 'FormilyPictureCardUpload',
                title: '移动端图片地址',
                required: false,
                'x-component-props': {
                  fileType: '.jpg,.JPG,.jpeg,.JPEG,.png,.PNG,.gif,.GIF',
                  maxCount: 1,
                  maxSize: 5,
                },
              }),
              reportUrl: renderFormItemSchema({
                title: '报告地址',
                required: true,
                'x-decorator': 'FormItem',
                'x-component': 'FormilyFileUpload',
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component-props': {
                  maxCount: 1,
                  maxSize: 20,
                },
                /** 监听文章内容分类，如果是报告类型，展示出来 */
                'x-reactions': {
                  dependencies: ['contentType'],
                  fulfill: {
                    schema: {
                      'x-visible': `{{Number($deps[0]) === 1}}`,
                    },
                  },
                },
              }),
              content: renderFormItemSchema({
                title: '文章内容',
                'x-decorator': 'FormItem',
                'x-component': 'FormilyMyEditor',
                required: true,
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component-props': {
                  onChange: (val: any) => onEditorChange(val, 'content'),
                },
                'x-reactions': {
                  dependencies: ['contentType'],
                  fulfill: {
                    schema: {
                      'x-visible': `{{Number($deps[0]) !== 1}}`,
                    },
                  },
                },
              }),
              contentEn: renderFormItemSchema({
                title: '文章内容-英文',
                'x-decorator': 'FormItem',
                'x-component': 'FormilyMyEditor',
                required: false,
                'x-decorator-props': {
                  gridSpan: 2,
                },
                'x-component-props': {
                  onChange: (val: any) => onEditorChange(val, 'contentEn'),
                },
                'x-reactions': {
                  dependencies: ['contentType'],
                  fulfill: {
                    schema: {
                      'x-visible': `{{Number($deps[0]) !== 1}}`,
                    },
                  },
                },
              }),
            },
          },
        },
      },
    },
  };
};
