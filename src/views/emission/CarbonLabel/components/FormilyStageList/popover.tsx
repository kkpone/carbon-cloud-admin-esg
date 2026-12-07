/**
 * 阶段分布 - 气泡弹出自定义组件
 */
import { EditOutlined } from '@ant-design/icons';
import { Button, Input, Popover } from 'antd';
import { memo, useState } from 'react';
import { Toast } from '@/utils/verifty';
import { RegBlank } from '../../reg';

type Props = {
  everyDataIndex: number;
  activeIndex?: number;
  stageName: string;
  closePopover: () => void;
  subPopover: (stageName: string, changeIndex: number) => void;
  clickActiveIndex: (changeIndex: number) => void;
};

export const StageListPopover = memo(
  ({
    everyDataIndex,
    activeIndex,
    stageName,
    closePopover,
    subPopover,
    clickActiveIndex,
  }: Props) => {
    /** 当前编辑输入框的内容 */
    const [editInput, setEditInput] = useState<string | undefined>(stageName);

    return (
      <Popover
        getPopupContainer={node => node}
        content={
          <div className='propveContent'>
            <Input
              placeholder='请输入阶段名称'
              value={editInput}
              maxLength={10}
              onChange={e => {
                setEditInput(e.target.value);
              }}
            />
            <div className='btnMain'>
              <Button className='everyBtn' onClick={closePopover}>
                取消
              </Button>
              <Button
                type='primary'
                className='everyBtn'
                onClick={() => {
                  const warnText = RegBlank(editInput);
                  if (!warnText) {
                    subPopover(editInput as string, everyDataIndex);
                  } else {
                    Toast('warn', warnText);
                  }
                }}
              >
                保存
              </Button>
            </div>
          </div>
        }
        title='阶段名称'
        trigger='click'
        open={activeIndex === everyDataIndex}
      >
        <EditOutlined
          className='titleIcon'
          onClick={() => {
            clickActiveIndex(everyDataIndex);
          }}
        />
      </Popover>
    );
  },
);
