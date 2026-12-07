/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Select } from '@formily/antd-v5';
import { Field as FieldType } from '@formily/core';
import { FormConsumer, observer, useField } from '@formily/react';
import { Tag } from 'antd';
import classNames from 'classnames';
import { useRef, useState } from 'react';

import { nanoid } from '@/utils';

import styles from './index.module.less';

export const INPUT_CHAR_PREFIX = '__INPUT__';
export const PARAM_CHAR_SIGN = '__PARAM__';

const operatorChar = ['+', '-', '*', '/', '(', ')'];

const FormulaInput = observer<{
  unitText: string;
  disabled: boolean;
  placeholder: string;
  params?: string;
}>(({ unitText, disabled, placeholder, params = 'paramItem' }) => {
  const [searchValue, setSearchValue] = useState('');
  const searchValRef = useRef('');

  const { value, onInput } = useField() as FieldType;

  const fieldValue = (value as { value: string; label: string }[]) || [];

  const onDeselect = (deselectValue: string) => {
    const filterValue = (fieldValue || []).filter(
      item => item.value !== deselectValue,
    );
    onInput(filterValue.length > 0 ? filterValue : undefined);
  };

  return (
    <div className={styles.formulaInput}>
      {!disabled ? (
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
                <FormConsumer>
                  {form => {
                    return (
                      <span>
                        {(form.values[params] || []).find(
                          (param: { id: string }) =>
                            param.id === tagValue.split(PARAM_CHAR_SIGN)[0],
                        )?.name || label}
                      </span>
                    );
                  }}
                </FormConsumer>
              </Tag>
            );
          }}
          dropdownRender={() => {
            return (
              <div className={styles.dropdownContent}>
                <div className={styles.dropdownBlock}>
                  <div className={styles.dropdownTitle}>运算符号</div>
                  <div className={styles.operatorContent}>
                    {operatorChar.map(char => (
                      <div
                        className={styles.operator}
                        key={char}
                        onClick={() => {
                          const inputValue = searchValRef.current.trim();

                          const inputNumber = Number(inputValue);

                          if (inputValue && !Number.isNaN(inputNumber)) {
                            onInput([
                              ...(fieldValue || []),
                              {
                                value: `${INPUT_CHAR_PREFIX}${nanoid()}`,
                                label: `${inputNumber}`,
                              },
                              {
                                value: `${INPUT_CHAR_PREFIX}${nanoid()}`,
                                label: char,
                              },
                            ]);
                          } else {
                            onInput([
                              ...(fieldValue || []),
                              {
                                value: `${INPUT_CHAR_PREFIX}${nanoid()}`,
                                label: char,
                              },
                            ]);
                          }
                          setSearchValue('');
                          searchValRef.current = '';
                        }}
                      >
                        {char}
                      </div>
                    ))}
                  </div>
                </div>
                <div className={styles.dropdownBlock}>
                  <div className={styles.dropdownTitle}>参数</div>
                  <FormConsumer>
                    {form => {
                      return (
                        <div>
                          {(form.values[params] || []).map(
                            (param: { id: string; name: string }) => {
                              return (
                                <div
                                  className={styles.param}
                                  key={param.id}
                                  onClick={() => {
                                    onInput([
                                      ...(fieldValue || []),
                                      {
                                        value: `${
                                          param.id
                                        }${PARAM_CHAR_SIGN}${nanoid()}`,
                                        label: param.name || '-',
                                      },
                                    ]);
                                  }}
                                >
                                  {param.name || '-'}
                                </div>
                              );
                            },
                          )}
                        </div>
                      );
                    }}
                  </FormConsumer>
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
                    value: `${INPUT_CHAR_PREFIX}${nanoid()}`,
                    label: `${inputNumber}`,
                  },
                ]);
              }
              setSearchValue('');
              searchValRef.current = '';
            }
          }}
        />
      ) : (
        (fieldValue || []).map(val => val.label).join('')
      )}
      {unitText && (
        <div
          className={classNames(styles.unitText, {
            [styles.readOnlyUnitText]: disabled,
          })}
        >
          {unitText}
        </div>
      )}
    </div>
  );
});

export default FormulaInput;
