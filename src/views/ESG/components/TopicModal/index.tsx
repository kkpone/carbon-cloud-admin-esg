import {
  FormItem,
  Input,
  FormGrid,
  Form,
  Select,
  NumberPicker,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Modal } from 'antd';
import { isNil } from 'lodash-es';
import { FC, useMemo, useState } from 'react';

import { getTopic } from '../../IndicatorLib/service';
import { Topic, TopicGroup } from '../../IndicatorLib/type';

const SchemaField = createSchemaField({
  components: {
    FormItem,
    Input,
    FormGrid,
    Select,
    NumberPicker,
  },
});

type TopicModalProps = {
  open: boolean;
  topicList: TopicGroup[];
  id?: number;
  moduleType?: number;
  onCancel: () => void;
  onConfirm: (val: Topic) => Promise<void> | void;
};

const TopicModal: FC<TopicModalProps> = ({
  open,
  id,
  moduleType,
  topicList,
  onCancel,
  onConfirm,
}) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const form = useMemo(() => createForm(), [open]);

  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      const val = await form.submit<Topic>();
      await onConfirm(val);
    } finally {
      setLoading(false);
    }
  };

  const afterOpenChange = (opened: boolean) => {
    if (opened) {
      const field = form.query('moduleType').take();
      field?.setComponentProps({
        options: topicList.map(group => {
          return {
            value: group.code,
            label: group.name,
          };
        }),
      });

      if (isNil(id)) {
        form.setValues({ moduleType });
      } else {
        getTopic({ id }).then(({ data }) => {
          form.setValues({ ...data.data });
        });
      }
    }
  };

  return (
    <Modal
      open={open}
      title={isNil(id) ? '新增议题' : '议题详情'}
      destroyOnClose
      okButtonProps={{ loading }}
      onClose={onCancel}
      onCancel={onCancel}
      onOk={submit}
      afterOpenChange={afterOpenChange}
    >
      <Form form={form} layout='vertical'>
        <SchemaField
          schema={{
            type: 'object',
            properties: {
              grid: {
                type: 'void',
                'x-component': 'FormGrid',
                'x-component-props': {
                  columnGap: 20,
                  maxColumns: 2,
                },
                properties: {
                  name: {
                    type: 'string',
                    title: '议题名称',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 100,
                      placeholder: '议题名称',
                    },
                  },
                  showName: {
                    type: 'string',
                    title: '议题名称-英文',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 100,
                      placeholder: '议题名称-英文',
                    },
                  },
                  moduleType: {
                    type: 'string',
                    title: 'ESG维度',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-component': 'Select',
                    'x-component-props': {
                      placeholder: '请选择',
                    },
                  },
                  orderNum: {
                    type: 'string',
                    title: '排序',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'NumberPicker',
                    'x-component-props': {
                      min: 0,
                      max: 100,
                      placeholder: '排序',
                      controls: false,
                    },
                  },
                  inSignificance: {
                    type: 'string',
                    title: '内部重要性',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'NumberPicker',
                    'x-component-props': {
                      min: 0,
                      max: 5,
                      placeholder: '内部重要性',
                      controls: false,
                      precision: 1,
                    },
                  },
                  outSignificance: {
                    type: 'string',
                    title: '外部重要性',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'NumberPicker',
                    'x-component-props': {
                      min: 0,
                      max: 5,
                      placeholder: '外部重要性',
                      controls: false,
                      precision: 1,
                    },
                  },
                },
              },
            },
          }}
        />
      </Form>
    </Modal>
  );
};

export default TopicModal;
