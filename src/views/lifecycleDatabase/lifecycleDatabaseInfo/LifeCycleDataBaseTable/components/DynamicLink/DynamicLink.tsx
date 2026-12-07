import React, { FC } from 'react';
import { useHistory } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import style from './index.module.less';
import { addTab } from '@/store/module/lifeCycleDatabase';

interface DynamicLinkProps {
  path: string;
  params: Record<string, string | number | undefined>;
  children: React.ReactNode;
}

const DynamicLink: FC<DynamicLinkProps> = ({ path, params, children }) => {
  // 检查params中是否有'id'且其值不为undefined
  const hasValidId = 'id' in params && params.id;
  const history = useHistory();
  const dispatch = useDispatch();
  // 只有当'id'存在时才构建URL
  let url: URL | null = null;
  if (hasValidId) {
    url = new URL(path, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        url?.searchParams.append(key, value?.toString());
      }
    });
  }
  // 根据是否有有效URL决定渲染链接还是纯文本
  return (
    <span className={style.linkTextValBox}>
      {hasValidId ? (
        <span
          onClick={() => {
            if (url) {
              dispatch(
                addTab({
                  title: children ? children.toString() : '',
                  path: url?.pathname + url?.search,
                }),
              );
              history.replace(url?.pathname + url?.search);
            }
          }}
          className={style.linkTextVal}
        >
          {children}
        </span>
      ) : (
        <span className={style.linkTextVal}>{children}</span>
      )}
    </span>
  );
};

export default DynamicLink;
