/** 不能全是空格  可以允许input的输入内容以空格开头、以空格结尾、中间也可以有空格、但是不允许筛去空格后没有实质内容。*/
export const REGEXP_BLANK = /^(?!(\s+$))/;

/**
 * @description: 输入内容不能全是空格
 * @param {string} value 当前输入的值
 */
export const RegBlank = (value?: string) => {
  if (!value) {
    return '请输入内容';
  }
  if (!REGEXP_BLANK.test(value)) {
    return '输入内容不能全是空格';
  }

  return '';
};
