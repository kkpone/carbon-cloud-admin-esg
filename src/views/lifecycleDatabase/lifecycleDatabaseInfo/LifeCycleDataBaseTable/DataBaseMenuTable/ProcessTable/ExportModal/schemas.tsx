import {
  renderFormItemSchema,
  renderFromGridSchema,
} from '@/views/website/utils';

export const schema = () => {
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
            ...renderFromGridSchema({ columns: 1 }),
            properties: {
              fileName: renderFormItemSchema({
                title: '文件名称',
                required: true,
                'x-component': 'Input',
              }),
            },
          },
        },
      },
    },
  };
};
