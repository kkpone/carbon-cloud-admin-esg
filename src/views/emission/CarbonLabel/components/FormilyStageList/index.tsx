/**
 * 碳标签 - 碳足迹核算 - 阶段分布
 */

import { useState } from 'react';
import { connect, mapProps, useField, useForm } from '@formily/react';
import { CloseCircleFilled, PlusCircleOutlined } from '@ant-design/icons';
import { uniqueId } from 'lodash-es';
import { FormilyStageListValue } from '../../type';
import './index.less';
import { StageListPopover } from './popover';
import { StageListInputNumber } from './inputNumber';

type Props = {
  value: FormilyStageListValue[];
  // 如果是主动减碳的不允许操作
  isReduce?: boolean;
  disabled?: boolean;
};

const FormilyStageList = ({ value, disabled, isReduce }: Props) => {
  const field = useField();
  const form = useForm();

  const reducePath = 'reduceObj.stageList';

  const fieldPath = field.path;
  /** 是否显示关闭Icon */
  const showCloseIcon = value.length > 1;

  /** 当前激活的内容 */
  const [activeIndex, setActiveIndex] = useState<number>();

  /**
   * 取消气泡弹框展示
   */
  const closePopover = () => {
    setActiveIndex(undefined);
  };

  /**
   * 点击激活指定的下标
   * @param clickIndex 激活下标
   */
  const clickActiveIndex = (clickIndex: number) => {
    setActiveIndex(clickIndex);
  };

  /**
   * 动态改变主动减排的文案信息
   */
  const changeReduceStageList = (stageName: string, changeIndex: number) => {
    /** 主动减排联动 */
    const reduceValue: FormilyStageListValue[] | undefined =
      form.getValuesIn(reducePath);
    if (!reduceValue) return;
    const newValue = reduceValue.map((nowVal, nowValIndex) => {
      if (changeIndex === nowValIndex) {
        nowVal.stageName = stageName;
      }
      return nowVal;
    });

    form.setValuesIn(reducePath, newValue);
  };

  /**
   * 编辑名称 - 提交
   */
  const subPopover = (stageName: string, changeIndex: number) => {
    const newValue = value.map((nowVal, nowValIndex) => {
      if (changeIndex === nowValIndex) {
        nowVal.stageName = stageName;
      }
      return nowVal;
    });
    form.setValuesIn(fieldPath, newValue);

    changeReduceStageList(stageName, changeIndex);
    setActiveIndex(undefined);
  };

  /**
   * 更改排放量
   * @param changeIndex 阶段下标
   * @param total 排放量
   */
  const changeEmissionTotal = (changeIndex: number, total: number | null) => {
    const newValue = value.map((nowVal, nowValIndex) => {
      if (changeIndex === nowValIndex) {
        nowVal.emissionTotal = total;
      }
      return nowVal;
    });
    form.setValuesIn(fieldPath, newValue);
  };

  /**
   * 删除阶段
   * @param removeIndex 选中的下标
   */
  const removeStageList = (removeIndex: number) => {
    const newValue = value.filter((val, valIndex) => {
      return removeIndex !== valIndex;
    });

    form.setValuesIn(fieldPath, newValue);
    /** 主动减排联动 */
    const reduceValue: FormilyStageListValue[] | undefined =
      form.getValuesIn(reducePath);
    if (reduceValue) {
      const newReduceValue = reduceValue.filter((val, valIndex) => {
        return removeIndex !== valIndex;
      });
      form.setValuesIn(reducePath, newReduceValue);
    }
  };

  /**
   * 添加阶段
   */
  const addStageList = () => {
    const newValue = [...value, { stageName: '添加阶段', emissionTotal: null }];
    form.setValuesIn(fieldPath, newValue);

    /** 主动减排联动 */
    const reduceValue: FormilyStageListValue[] | undefined =
      form.getValuesIn(reducePath);
    if (reduceValue) {
      form.setValuesIn(reducePath, [
        ...reduceValue,
        { stageName: '添加阶段', emissionTotal: null },
      ]);
    }
  };

  return (
    <div className='stageListMain'>
      {value.map((everyData, everyDataIndex) => {
        return (
          <div
            key={uniqueId()}
            className={`everyListMain ${
              activeIndex === everyDataIndex ? 'activeListMain' : ''
            }`}
          >
            <div className='titleMain'>
              <span>{everyData.stageName}</span>
              {!isReduce && !disabled && (
                <StageListPopover
                  everyDataIndex={everyDataIndex}
                  activeIndex={activeIndex}
                  closePopover={closePopover}
                  stageName={everyData.stageName}
                  clickActiveIndex={clickActiveIndex}
                  subPopover={subPopover}
                />
              )}
            </div>
            <StageListInputNumber
              disabled={disabled}
              everyDataIndex={everyDataIndex}
              emissionTotal={everyData?.emissionTotal}
              changeEmissionTotal={changeEmissionTotal}
            />
            {showCloseIcon && !isReduce && !disabled && (
              <CloseCircleFilled
                className='closeIcon'
                onClick={() => {
                  removeStageList(everyDataIndex);
                }}
              />
            )}
          </div>
        );
      })}

      {!isReduce && !disabled && value.length < 10 && (
        <div className='everyListMain addListMain' onClick={addStageList}>
          <PlusCircleOutlined className='addIcon' />
          <span className='addText'>添加阶段</span>
        </div>
      )}
    </div>
  );
};

export default connect(
  FormilyStageList,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
