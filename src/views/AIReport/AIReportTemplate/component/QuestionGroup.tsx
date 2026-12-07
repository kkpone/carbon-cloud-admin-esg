/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC, memo, useEffect, useMemo, useRef, useState } from 'react';
import { Form, Input, Modal } from 'antd';
import { PlusCircleFilled } from '@ant-design/icons';
import { debounce } from 'lodash-es';
import { QUESTION_TYPE } from '../constant';
import { nanoid } from '../utils';
import deleteIcon from '@/assets/icon/carbonLabel/icon_delete.svg';
import logicIcon from '@/assets/icon/carbonLabel/icon_logic.svg';
import styles from '../index.module.less';
import Question from './Question';
import LogicDrawer from './LogicDrawer';

type QuestionGroupProps = {
  group: Record<string, any>;
  jsonSchemaRef: { current: any[] };
  businessOptions: { value: string; label: string }[];
  otherContentOptions: { value: string; label: string }[];
  addGroup: (groupId: string) => void;
  deleteGroup: (groupId: string) => void;
};

const { Item } = Form;
const evt = new Event('updateCategory');
const QuestionGroup: FC<QuestionGroupProps> = ({
  group: propsGroup,
  jsonSchemaRef,
  businessOptions,
  otherContentOptions,
  addGroup,
  deleteGroup,
}) => {
  const [group, setGroup] = useState(() => ({ ...propsGroup }));

  const [logicDrawerOpen, setLogicDrawerOpen] = useState(false);

  const updateFlagRef = useRef(false);

  const { title, description, properties } = group;
  const num = group['x-num'];
  const groupId = group['x-designable-id'] as string;
  const questions = properties as Record<string, any>[];

  const editGroup = (val: Record<string, any>) => {
    setGroup({ ...group, ...val });
  };

  const addQuestion = (index: number) => {
    const newQuestion = {
      type: 'string',
      'x-designable-id': nanoid(),
      title: '',
      description: '',
      'x-num': '',
      'x-component': QUESTION_TYPE.TextArea,
      'x-component-props': {},
    };
    if (group.properties instanceof Array) {
      group.properties.splice(index + 1, 0, newQuestion);
    } else {
      Object.assign(group, {
        properties: [newQuestion],
      });
    }

    setGroup({ ...group });
  };

  const deleteQuestion = (questionId: string) => {
    Modal.confirm({
      title: '确认',
      content: '确认删除该问题？',
      onOk: () => {
        Object.assign(group, {
          properties: ((group.properties as Array<any>) || []).filter(
            (question: Record<string, any>) =>
              question['x-designable-id'] !== questionId,
          ),
        });
        setGroup({ ...group });
      },
    });
  };

  const dispatchUpdateCategoryEvent = useMemo(
    () => debounce(() => window.dispatchEvent(evt), 500),
    [],
  );

  useEffect(() => {
    Object.assign(propsGroup, {
      newJsonSchema: group,
    });
    if (updateFlagRef.current) {
      dispatchUpdateCategoryEvent();
    } else {
      updateFlagRef.current = true;
    }
  }, [group]);

  return (
    <div>
      <LogicDrawer
        open={logicDrawerOpen}
        hasExtraInfo
        jsonSchemaRef={jsonSchemaRef}
        instance={group}
        groupId={groupId}
        businessOptions={businessOptions}
        otherContentOptions={otherContentOptions}
        onCancel={() => setLogicDrawerOpen(false)}
        onConfirm={(logic: any[]) => {
          editGroup({ logic: logic[0] });
          setLogicDrawerOpen(false);
        }}
      />
      <div className={styles.groupContent}>
        <div className={styles.questionInfo} id={`ques-${groupId}`}>
          <div>
            <Input
              className={styles.numberInput}
              value={num}
              maxLength={100}
              placeholder='编号'
              onChange={e => editGroup({ 'x-num': e.target.value })}
            />
            <Item className={styles.titleInput} id={`${groupId}-title`}>
              <Input
                value={title}
                maxLength={300}
                placeholder='标题'
                onChange={e => {
                  editGroup({ title: e.target.value });
                }}
              />
            </Item>
          </div>
          <Input
            className={styles.infoInput}
            value={description}
            maxLength={300}
            placeholder='请输入题目说明（选填）'
            onChange={e => editGroup({ description: e.target.value })}
          />
          <div className={styles.addContent}>
            <div
              className={styles.addBtn}
              onClick={() => addQuestion(questions?.length ?? 0)}
            >
              <PlusCircleFilled className={styles.addIcon} />
              <span>添加子题目</span>
            </div>
            <div className={styles.addBtn} onClick={() => addGroup(groupId)}>
              <PlusCircleFilled className={styles.addIcon} />
              <span>在下方添加题目</span>
            </div>
          </div>
        </div>
        <div className={styles.questionOperate}>
          <div
            className={styles.operateBtn}
            onClick={() => deleteGroup(groupId)}
          >
            <img alt='' src={deleteIcon} />
            <span className={styles.operateText}>删除</span>
          </div>
          <div
            className={styles.operateBtn}
            onClick={() => {
              setLogicDrawerOpen(true);
            }}
          >
            <img alt='' src={logicIcon} />
            <span className={styles.operateText}>逻辑</span>
          </div>
        </div>
      </div>
      {(questions || []).map((question, questionIndex) => {
        const questionId = question['x-designable-id'];
        return (
          <Question
            key={questionId}
            groupId={groupId}
            businessOptions={businessOptions}
            otherContentOptions={otherContentOptions}
            question={question}
            jsonSchemaRef={jsonSchemaRef}
            index={questionIndex}
            addQuestion={addQuestion}
            deleteQuestion={deleteQuestion}
          />
        );
      })}
    </div>
  );
};

export default memo(QuestionGroup);
