/** 正数（包括小数） */
export const REGEXP_MORE_ZERO_DECIMALS = /^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/;

/**
 * @description: 小数最多输入几位
 * @param {number} num 位数
 * @return {RegExp} 正则
 */
export const regexpDecimalsNum = (num: number, min?: number) =>
  // eslint-disable-next-line no-useless-escape
  new RegExp(
    // eslint-disable-next-line no-useless-escape
    `(^-?[0-9]{1,11}$)|(^-?[0-9]{1,11}[\.]{1}[0-9]{${
      typeof min === 'number' ? min : 1
    },${num}}$)`,
  );

export const genLengthValidator =
  (options: { max: number } | { min: number } | { max: number; min: number }) =>
  (value: string) => {
    const len = value?.length;
    if ('max' in options && 'min' in options) {
      return len <= options.max && len >= options.min
        ? ''
        : `长度介于${options.min}-${options.max}之间`;
    }
    if ('max' in options) {
      return len > options.max ? `最长${options.max}个字符` : '';
    }
    return len < options.min ? `最少${options.min}个字符` : '';
  };

export const genRequiredValidator = (options: {
  title: string;
  isSelect?: boolean;
}) => ({
  required: true,
  message: `请${options.isSelect ? '选择' : '填写'}${options.title}`,
});

export const genNumberValidator =
  (options?: { max?: number; decimalPlace?: number; includeMax?: boolean }) =>
  (value: string) => {
    if (!value) return '';
    const { max, decimalPlace, includeMax } = options || {};

    if (!REGEXP_MORE_ZERO_DECIMALS.test(value) || Number(value) < 0) {
      return '大于等于0';
    }

    if (max !== undefined) {
      if (includeMax) {
        if (Number(value) > max) {
          return `必须小于等于${max}`;
        }
      } else if (Number(value) >= max) {
        return `必须小于${max}`;
      }
    }

    if (
      decimalPlace !== undefined &&
      !regexpDecimalsNum(decimalPlace).test(value)
    ) {
      return `小数位数最多保留${decimalPlace}位`;
    }

    return '';
  };
