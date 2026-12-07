/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, Drawer, Dropdown, Form, Input, Select } from 'antd';
import { FC, useEffect, useRef, useState } from 'react';
import { TagInput } from '@douyinfe/semi-ui';
import { flatMap } from 'lodash-es';
import { filterPrevFormulaQuestions } from '../utils';
import styles from '../index.module.less';

type FormulaDrawerProps = {
  open: boolean;
  formula: any;
  groupId: string;
  questionId: string;
  jsonSchemaRef: { current: any };
  formulaOptions: { value: string; label: string }[];
  questionOptions?: { id: string; label: string }[];
  onCancel: () => void;
  onConfirm: (data: { formula: any; reactions: any }) => void;
};

const { Item } = Form;

const itemProps = {
  labelAlign: 'left' as const,
  labelCol: { span: 3 },
  wrapperCol: { span: 21 },
};

type QuesOption = {
  id: string;
  key: string;
  label: string;
  children?: QuesOption[];
};

const FormulaDrawer: FC<FormulaDrawerProps> = ({
  open,
  formula: propsFormula,
  formulaOptions,
  questionOptions,
  groupId,
  questionId,
  jsonSchemaRef,
  onCancel,
  onConfirm,
}) => {
  const [formula, setFormula] = useState<{
    type: string;
    queue?: (string | { id: string; path: string[] })[];
    promptWords?: string;
  }>({
    type: 'formula',
  });

  const [quesOptions, setQuesOptions] = useState<QuesOption[]>([]);

  const formulaInputRef = useRef<TagInput>(null);

  const { type, queue = [], promptWords = '' } = formula;

  const queueAdd = (items: (string | { id: string; path: string[] })[]) => {
    setFormula({
      ...formula,
      queue: [...queue, ...items],
    });
    formulaInputRef.current?.focus();
  };

  const queueRemove = (index: number) => {
    queue.splice(index, 1);
    setFormula({
      ...formula,
      queue: [...queue],
    });
  };

  const onFormulaSave = () => {
    if (type === 'formula') {
      let depsIndex = 0;

      const dependencies = queue
        .filter(item => typeof item === 'object')
        .map(item => (item as { path: string[] }).path.join('.'));

      const isEmptyQueue = queue.length === 0;

      onConfirm({
        formula: isEmptyQueue
          ? undefined
          : {
              type,
              queue,
            },
        reactions: isEmptyQueue
          ? undefined
          : {
              dependencies,
              fulfill: {
                schema: {
                  value: `{{${queue.reduce((prevString: string, queueItem) => {
                    if (typeof queueItem === 'object') {
                      return `${prevString}$deps[${depsIndex++}]`;
                    }
                    return `${prevString}${queueItem}`;
                  }, '')}}}`,
                },
              },
            },
      });
    } else if (type === 'AI') {
      onConfirm({
        formula: promptWords
          ? {
              type,
              promptWords,
            }
          : undefined,
        reactions: undefined,
      });
    }
  };

  useEffect(() => {
    if (open) {
      setFormula({ ...(propsFormula || { type: 'formula' }) });
    } else {
      setFormula({ type: 'formula' });
    }
  }, [propsFormula, open]);

  useEffect(() => {
    if (open) {
      setQuesOptions(
        (
          questionOptions ||
          filterPrevFormulaQuestions({
            jsonSchema: jsonSchemaRef.current,
            groupId,
            questionId,
          })
        ).map(opt => ({ ...opt, key: opt.id, label: opt.label || opt.title })),
      );
    }
  }, [questionOptions, open]);

  return (
    <Drawer
      open={open}
      title='公式设置'
      width={720}
      footer={
        <div className={styles.drawerFooter}>
          <Button onClick={onCancel}>取消</Button>
          <Button
            rootClassName={styles.drawerConfirmBtn}
            type='primary'
            onClick={onFormulaSave}
          >
            确认
          </Button>
        </div>
      }
      onClose={onCancel}
    >
      <Item {...itemProps} label='公式类型'>
        <Select
          value={type}
          options={formulaOptions}
          onChange={formulaType => {
            setFormula({ type: formulaType });
          }}
        />
      </Item>
      {type === 'formula' && (
        <>
          <Item {...itemProps} label='函数表达式'>
            <TagInput
              addOnBlur
              ref={formulaInputRef}
              placeholder='函数表达式'
              value={queue.map(queueItem =>
                typeof queueItem === 'string'
                  ? queueItem
                  : flatMap(quesOptions, opt => [
                      opt,
                      ...(opt.children || []),
                    ]).find(({ id }) => id === queueItem.id)?.label || '',
              )}
              onAdd={val => queueAdd(val)}
              onRemove={(_, index) => queueRemove(index)}
            />
          </Item>
          <Dropdown
            menu={{
              items: quesOptions,
              onClick: info => {
                queueAdd([{ id: info.key, path: info.keyPath.reverse() }]);
              },
            }}
          >
            <Button>选择题目</Button>
          </Dropdown>
        </>
      )}
      {type === 'AI' && (
        <Item {...itemProps} label='提示词'>
          <Input.TextArea
            placeholder='提示词'
            value={promptWords}
            onChange={e =>
              setFormula({ ...formula, promptWords: e.target.value })
            }
          />
        </Item>
      )}
    </Drawer>
  );
};

export default FormulaDrawer;
