/**
 * @file form 底部的按钮区域
 */
import classNames from 'classnames';
import { isUndefined } from 'lodash-es';
import { FC } from 'react';

import style from './index.module.scss';
import { Button, ButtonProps } from '../Button';
import { Tooltip } from 'antd';

export type FormActionsProps = {
  buttons: (ButtonProps & { title: string; tip: string })[];
  className?: string;
};

export const FormActions: FC<FormActionsProps> = ({ className, buttons }) => {
  return (
    <div className={classNames(style.wrapper, className)}>
      {buttons
        .filter(item => !isUndefined(item))
        .map(({ title, className, ...btn }) => (
          <Tooltip title={btn.tip}>
            <Button
              className={classNames(style.button, className)}
              {...btn}
              key={title}
            >
              {title}
            </Button>
          </Tooltip>
        ))}
    </div>
  );
};
