/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Tree } from 'antd';
import { FC, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styles from '../index.module.less';

type CategoryTreeProps = {
  jsonSchemaRef: { current: any[] };
};

const CategoryTree: FC<CategoryTreeProps> = ({ jsonSchemaRef }) => {
  const [, updateState] = useState({});

  const sidebarOpened = useSelector<{ app: { sidebar: { opened: boolean } } }>(
    state => state.app.sidebar.opened,
  );

  useEffect(() => {
    const updateCategory = () => updateState({});

    window.addEventListener('updateCategory', updateCategory);

    return () => window.removeEventListener('updateCategory', updateCategory);
  }, []);

  return (
    <div
      className={styles.categoryTree}
      style={{
        left: sidebarOpened ? 233 : 83,
      }}
    >
      {jsonSchemaRef.current.length > 0 && (
        <Tree
          height={600}
          defaultExpandAll
          treeData={jsonSchemaRef.current.map((schema, index) => {
            const group = schema.newJsonSchema || schema;
            return {
              title: group['x-num'] || `分组${index + 1}`,
              key: group['x-designable-id'],
              children: group.properties?.map(
                (question: Record<string, any>, qIndex: number) => {
                  const questionIns = question.newQuestion || question;
                  return {
                    title: questionIns['x-num'] || `问题${qIndex + 1}`,
                    key: questionIns['x-designable-id'],
                  };
                },
              ),
            };
          })}
          onSelect={keys => {
            const dom = document.querySelector(`#ques-${keys[0]}`);
            dom?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }}
        />
      )}
    </div>
  );
};

export default CategoryTree;
