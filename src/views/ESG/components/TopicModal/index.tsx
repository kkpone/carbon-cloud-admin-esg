import {
  FormItem,
  Input,
  FormGrid,
  Form,
  Select,
  NumberPicker,
  Cascader,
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
    Cascader,
  },
});

type TopicModalProps = {
  open: boolean;
  topicList: TopicGroup[];
  id?: number;
  moduleType?: number;
  parentId?: number;
  onCancel: () => void;
  onConfirm: (val: Topic) => Promise<void> | void;
};

type TopicOption = {
  value: number;
  label: string;
  disabled?: boolean;
  children?: TopicOption[];
};

const buildTopicCascaderOptions = (
  nodes: Topic[],
  excludeId?: number,
): TopicOption[] => {
  return nodes.map(node => ({
    value: node.id,
    label: node.name,
    disabled: excludeId === node.id,
    children: node.children?.length
      ? buildTopicCascaderOptions(node.children, excludeId)
      : undefined,
  }));
};

const findTopicPath = (
  nodes: Topic[],
  targetId?: number,
  trail: number[] = [],
): number[] | undefined => {
  if (!targetId) {
    return undefined;
  }
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const nextTrail = [...trail, node.id];
    if (node.id === targetId) {
      return nextTrail;
    }
    if (node.children?.length) {
      const found = findTopicPath(node.children, targetId, nextTrail);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};

const TopicModal: FC<TopicModalProps> = ({
  open,
  id,
  moduleType,
  parentId,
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
      const val = await form.submit<Topic & { parentTopicPath?: number[] }>();
      const { parentTopicPath, ...rest } = val;
      const resolvedParentId =
        Array.isArray(parentTopicPath) && parentTopicPath.length > 0
          ? parentTopicPath[parentTopicPath.length - 1]
          : 0;
      await onConfirm({
        ...rest,
        parentId: resolvedParentId,
      });
    } finally {
      setLoading(false);
    }
  };

  const syncParentOptions = (targetModuleType?: number, excludeId?: number) => {
    const group = topicList.find(g => Number(g.code) === Number(targetModuleType));
    const options = group
      ? buildTopicCascaderOptions(group.topicList || [], excludeId)
      : [];
    form.query('parentTopicPath').take()?.setComponentProps({
      options,
    });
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
        onChange: (val: number) => {
          form.setValues({ parentTopicPath: undefined });
          syncParentOptions(val, id);
        },
      });

      if (isNil(id)) {
        syncParentOptions(moduleType);
        const group = topicList.find(g => Number(g.code) === Number(moduleType));
        const parentTopicPath =
          parentId && group
            ? findTopicPath(group.topicList || [], parentId)
            : undefined;
        form.setValues({ moduleType, parentTopicPath });
      } else {
        getTopic({ id }).then(({ data }) => {
          const detail = data.data;
          if (!detail) {
            return;
          }
          syncParentOptions(detail.moduleType, detail.id);
          const group = topicList.find(
            g => Number(g.code) === Number(detail.moduleType),
          );
          const parentTopicPath =
            detail.parentId && group
              ? findTopicPath(group.topicList || [], detail.parentId)
              : undefined;
          form.setValues({ ...detail, parentTopicPath });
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
                  parentTopicPath: {
                    type: 'array',
                    title: '上级议题',
                    'x-decorator': 'FormItem',
                    'x-component': 'Cascader',
                    'x-component-props': {
                      placeholder: '留空则为一级议题',
                      allowClear: true,
                      changeOnSelect: true,
                      showSearch: true,
                      expandTrigger: 'hover',
                    },
                  },
                  orderNum: {
                    type: 'string',
                    title: '排序',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'NumberPicker',
                    'x-component-props': {
                      min: 0,
                      max: 100,
                      placeholder: '排序',
                      controls: false,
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
