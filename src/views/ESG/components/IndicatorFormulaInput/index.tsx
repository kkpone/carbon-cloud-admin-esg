/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Select } from '@formily/antd-v5';
import { Field as FieldType } from '@formily/core';
import { observer, useField } from '@formily/react';
import { Button, Cascader, Dropdown, Popover, Tag } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { nanoid } from '@/utils';

import styles from './index.module.less';
import { Indicator } from '../../IndicatorLib/type';
import {
  getFactorList,
  getSimpleIndicatorList,
} from '../IndicatorDetails/service';
import { INDICATOR_NATURE_TYPE } from '../../constant';

export const PARAM_CHAR_SIGN = '__PARAM__';

export const FORMULA_PATTERN_TYPE = {
  INDICATOR: '0',
  FACTOR: '1',
  CALC: '2',
};

const operatorChar = ['+', '-', '*', '/', '(', ')'];

const IndicatorFormulaInput = observer<{
  disabled: boolean;
  placeholder: string;
  params?: string;
}>(({ disabled, placeholder }) => {
  const [searchValue, setSearchValue] = useState('');

  const searchValRef = useRef('');

  const [indicatorList, setIndicatorList] = useState<Indicator[]>([]);

  const [indicatorOpen, setIndicatorOpen] = useState(false);

  const [factorList, setFactorList] = useState<
    {
      id: number;
      code: string;
      name: string;
      typeName: string;
      factorValue: number;
      unitName: string;
    }[]
  >([]);

  const { value, onInput } = useField() as FieldType;

  const fieldValue =
    (value as { value: string; label: string; type: number }[]) || [];

  const onDeselect = (deselectValue: string) => {
    const filterValue = (fieldValue || []).filter(
      item => item.value !== deselectValue,
    );
    onInput(filterValue.length > 0 ? filterValue : undefined);
  };

  useEffect(() => {
    getSimpleIndicatorList({
      indicatorType: INDICATOR_NATURE_TYPE.NUMERIC,
    }).then(({ data }) => {
      setIndicatorList(data.data);
    });
    getFactorList().then(({ data }) => {
      setFactorList(data.data);
    });
  }, []);

  return (
    <div>
      {!disabled ? (
        <div>
          <Select
            className={styles.select}
            value={fieldValue}
            options={fieldValue}
            mode='tags'
            suffixIcon={null}
            searchValue={searchValue}
            placeholder={placeholder}
            onSearch={val => {
              setSearchValue(val);
              searchValRef.current = val;
            }}
            tagRender={prop => {
              const { value: tagValue, label } = prop as {
                value: string;
                label: string;
              };

              return (
                <Tag closeIcon onClose={() => onDeselect(tagValue)}>
                  {label}
                </Tag>
              );
            }}
            dropdownRender={() => {
              return (
                <div className={styles.dropdownContent}>
                  <div className={styles.dropdownBlock}>
                    <div className={styles.dropdownTitle}>运算符号</div>
                    <div className={styles.operatorContent}>
                      {operatorChar.map(char => {
                        return (
                          <div
                            className={styles.operator}
                            onClick={() => {
                              const inputValue = searchValRef.current.trim();
                              const inputNumber = Number(inputValue);
                              if (inputValue && !Number.isNaN(inputNumber)) {
                                onInput([
                                  ...(fieldValue || []),
                                  {
                                    value: nanoid(),
                                    label: `${inputNumber}`,
                                    type: FORMULA_PATTERN_TYPE.CALC,
                                  },
                                  {
                                    value: nanoid(),
                                    label: char,
                                    type: FORMULA_PATTERN_TYPE.CALC,
                                  },
                                ]);
                              } else {
                                onInput([
                                  ...(fieldValue || []),
                                  {
                                    value: nanoid(),
                                    label: char,
                                    type: FORMULA_PATTERN_TYPE.CALC,
                                  },
                                ]);
                              }
                              setSearchValue('');
                              searchValRef.current = '';
                            }}
                          >
                            {char}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }}
            onBlur={() => {
              setTimeout(() => {
                setSearchValue('');
                searchValRef.current = '';
              }, 100);
            }}
            onDeselect={onDeselect}
            onInputKeyDown={({ code }) => {
              if (code === 'Enter') {
                const inputValue = searchValRef.current.trim();

                const inputNumber = Number(inputValue);

                if (inputValue && !Number.isNaN(inputNumber)) {
                  onInput([
                    ...(fieldValue || []),
                    {
                      value: nanoid(),
                      label: `${inputNumber}`,
                      type: FORMULA_PATTERN_TYPE.CALC,
                    },
                  ]);
                }
                setSearchValue('');
                searchValRef.current = '';
              }
            }}
          />
          <div className={styles.paramRow}>
            <Popover
              open={indicatorOpen}
              trigger={'click'}
              arrow={false}
              placement='bottomLeft'
              destroyTooltipOnHide
              content={
                <Cascader
                  open
                  changeOnSelect
                  showSearch
                  value={[]}
                  expandTrigger='hover'
                  options={indicatorList}
                  placeholder='搜索议题'
                  fieldNames={{ value: 'code', label: 'name' }}
                  onChange={(_, opts) => {
                    const selectedOpt = opts[opts.length - 1];
                    if (selectedOpt.level > 2) {
                      onInput([
                        ...(fieldValue || []),
                        {
                          value: `${
                            selectedOpt.code
                          }${PARAM_CHAR_SIGN}${nanoid()}`,
                          label: selectedOpt.name,
                          type: FORMULA_PATTERN_TYPE.INDICATOR,
                        },
                      ]);
                      setIndicatorOpen(false);
                    }
                  }}
                />
              }
              onOpenChange={setIndicatorOpen}
            >
              <Button>选择指标</Button>
            </Popover>
            <Dropdown
              trigger={['click']}
              arrow={false}
              placement='bottomLeft'
              destroyPopupOnHide
              menu={{
                style: {
                  maxHeight: 400,
                  overflowY: 'auto',
                },
                items: factorList.map(factor => ({
                  key: factor.code,
                  label: `${factor.name}-${factor.typeName}-${factor.factorValue}${factor.unitName}`,
                  onClick: () => {
                    onInput([
                      ...(fieldValue || []),
                      {
                        value: `${factor.code}${PARAM_CHAR_SIGN}${nanoid()}`,
                        label: factor.name,
                        type: FORMULA_PATTERN_TYPE.FACTOR,
                      },
                    ]);
                    setIndicatorOpen(false);
                  },
                })),
              }}
            >
              <Button>选择因子</Button>
            </Dropdown>
          </div>
        </div>
      ) : (
        (fieldValue || []).map(val => val.label).join('')
      )}
    </div>
  );
});

export default IndicatorFormulaInput;
