/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Modal, Spin } from 'antd';
import { useHistory, useParams } from 'react-router-dom';
import { QUESTION_TYPE } from './constant';

import styles from './index.module.less';
import QuestionGroup from './component/QuestionGroup';
import { getCDPDicts, getReportTemplate, saveReportTemplate } from './service';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import CategoryTree from './component/CategoryTree';
import { nanoid } from './utils';

const AIReportTemplate: FC = () => {
  const [jsonSchema, setJsonSchema] = useState<Record<string, any>[]>([]);

  const jsonSchemaRef = useRef<Record<string, any>[]>(jsonSchema);

  const [loading, setLoading] = useState(false);

  const [businessOptions, setBusinessOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const [otherContentOptions, setOtherContentOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const { id } = useParams<{ id: string }>();

  const history = useHistory();

  const groupIndexMap: Record<string, number> = useMemo(() => {
    return jsonSchema.reduce((p, c, index) => {
      return {
        ...p,
        [c['x-designable-id']]: index,
      };
    }, {});
  }, [jsonSchema]);

  useEffect(() => {
    getCDPDicts().then(({ data }) => {
      const { cdp_other_content = [], cdp_business = [] } = data.data || {};
      setBusinessOptions(
        cdp_business.map(({ dictValue, dictLabel }) => ({
          value: dictValue,
          label: dictLabel,
        })),
      );
      setOtherContentOptions(
        cdp_other_content.map(({ dictValue, dictLabel }) => ({
          value: dictValue,
          label: dictLabel,
        })),
      );
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const defaultJsonSchema = [
      {
        type: 'object',
        'x-designable-id': nanoid(),
        title: '',
        description: '',
        'x-num': '',
        properties: [
          {
            type: 'string',
            'x-designable-id': nanoid(),
            title: '',
            description: '',
            'x-num': '',
            'x-component': QUESTION_TYPE.TextArea,
            'x-component-props': {},
          },
        ],
      },
    ];

    getReportTemplate({ id })
      .then(({ data }) => {
        if (data.data.content) {
          setJsonSchema(JSON.parse(data.data.content));
        } else {
          setJsonSchema(defaultJsonSchema);
        }
      })
      .catch(() => {
        Toast('error', '模板解析失败');
        setJsonSchema(defaultJsonSchema);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const addGroup = (groupId: string) => {
    const groupIndex = groupIndexMap[groupId];
    const groupKey = nanoid();
    jsonSchema.splice(groupIndex + 1, 0, {
      type: 'object',
      'x-designable-id': groupKey,
      title: '',
      description: '',
      'x-num': '',
      properties: [],
    });
    setJsonSchema([...jsonSchema]);
  };

  const deleteGroup = (groupId: string) => {
    Modal.confirm({
      title: '确认',
      content: '删除该分组？',
      onOk: () => {
        jsonSchema.splice(groupIndexMap[groupId], 1);
        setJsonSchema([...jsonSchema]);
      },
    });
  };

  const submit = async () => {
    setLoading(true);
    try {
      await saveReportTemplate({
        id,
        content: JSON.stringify(
          jsonSchema.map(schema => {
            const submittedSchema = schema.newJsonSchema || schema;
            return {
              ...submittedSchema,
              properties: submittedSchema.properties?.map((question: any) => {
                return question.newQuestion || question;
              }),
            };
          }),
        ),
      });
      Toast('success', '保存成功');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    jsonSchemaRef.current = jsonSchema;
  }, [jsonSchema]);

  return (
    <div className={styles.AIReportTemplate}>
      <div className={styles.AIReportTemplateHeader}>
        <Button
          className={styles.templateBtn}
          onClick={() => history.push(RouteMaps.AIReport)}
        >
          取消
        </Button>
        <Button
          className={styles.templateBtn}
          type='primary'
          loading={loading}
          onClick={submit}
        >
          保存报告
        </Button>
      </div>
      <CategoryTree jsonSchemaRef={jsonSchemaRef} />
      <div className={styles.AIReportTemplateContent}>
        <Spin spinning={loading}>
          <div className={styles.template}>
            {jsonSchema.map(group => {
              const groupId = group['x-designable-id'] as string;

              return (
                <QuestionGroup
                  key={groupId}
                  jsonSchemaRef={jsonSchemaRef}
                  group={group}
                  businessOptions={businessOptions}
                  otherContentOptions={otherContentOptions}
                  addGroup={addGroup}
                  deleteGroup={deleteGroup}
                />
              );
            })}
          </div>
        </Spin>
      </div>
    </div>
  );
};

export default AIReportTemplate;
