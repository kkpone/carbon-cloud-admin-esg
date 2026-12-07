/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 16:11:18
 */
/**
 * @file 表单的操作 menu
 */

import { Button } from 'antd';
import { ButtonProps } from 'antd/es/button';
import { memo, ReactNode } from 'react';
import style from './index.module.less';

export type MenuType = {
  key: string;
  label: ReactNode;
  disabled?: boolean;
  onClick?: (ev: MouseEvent) => any;
};

export type TableActionsProps =
  // Omit<DropdownProps, 'overlay'> &
  {
    /** 默认为 「更多」 */
    // buttonName?: ReactNode;
    menus: MenuType[];
    buttonProps?: ButtonProps[];
    /** 当前dropdown 的key E2E 测试需要 */
    // dropDownKey?: string | number;
  };

export const TableActions = memo(
  ({
    // buttonName,
    buttonProps,
    menus,
  }: // dropDownKey = 'more',
  // ...props
  TableActionsProps) => {
    // const menu = useMemo(
    //   () => (
    //     // @ts-ignore  这里类型比较复杂，目前只需要 MenuItemProps
    //     <Menu items={menus?.slice(1)} />
    //   ),
    //   [menus],
    // );

    const renderButton = (menuList: MenuType[]) => (
      <>
        {menuList.map((m, index) => (
          // @ts-ignore  fix aria-label 属性不支持
          <Button
            key={m?.key}
            onClick={ev => m?.onClick?.(ev as unknown as MouseEvent)}
            type='link'
            {...(buttonProps?.[index] || {})}
            aria-label={m?.label}
          >
            {m?.label}
          </Button>
        ))}
      </>
    );

    // if (menus.length <= 2) {
    return <div className={style.actionsWrapper}>{renderButton(menus)}</div>;
    // }
    //  操作按钮改为全部展示
    // return (
    //   <div className={style.actionsWrapper}>
    //     {renderButton(menus.slice(0, 1))}
    //     <Dropdown
    //       placement='bottomRight'
    //       {...props}
    //       overlayClassName={classNames(
    //         style.tableDropdownWrapper,
    //         props?.overlayClassName,
    //         `table-dropdown-overlay-${dropDownKey}`,
    //       )}
    //       overlay={menu}
    //     >
    //       <Button type='link' aria-label={`table-actions-${dropDownKey}`}>
    //         {buttonName || '更多'}
    //         <IconFont type='icon-icon-zhankai' />
    //       </Button>
    //     </Dropdown>
    //   </div>
    // );
  },
);
