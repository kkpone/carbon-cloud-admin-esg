import { INPUT_CHAR_PREFIX, PARAM_CHAR_SIGN } from '@components/FormulaInput';
import { AxiosError } from 'axios';

import { validateFormula } from './service';

let formulaValidateReqController: AbortController;

export const formulaValidator = async (
  val: { value: string; label: string }[],
) => {
  if (!val || val.length === 0) {
    return '';
  }

  formulaValidateReqController?.abort();
  formulaValidateReqController = new AbortController();

  try {
    const { data } = await validateFormula(
      {
        variateIds: val
          .filter(({ value }) => !value.startsWith(INPUT_CHAR_PREFIX))
          .map(({ value }) => value.split(PARAM_CHAR_SIGN)[0]),
        formulaString: val
          .map(({ value, label }) =>
            value.startsWith(INPUT_CHAR_PREFIX)
              ? label
              : value.split(PARAM_CHAR_SIGN)[0],
          )
          .join(''),
      },
      formulaValidateReqController,
    );

    return data.data ? '' : '公式不合法';
  } catch (err) {
    if ((err as AxiosError).code === 'ERR_CANCELED') {
      return '';
    }
    throw err;
  }
};

export const findCascadeValue = (
  dict: { [Key: string]: any }[],
  value: (string | number)[],
  keyMap: {
    label: string;
    value: string;
    children: string;
  },
) => {
  const category = dict.find(item => item[keyMap.value] === value[0]);
  const classify = (
    category?.[keyMap.children] as { [Key: string]: any }[]
  )?.find(item => item[keyMap.value] === value[1]);

  return [category, classify];
};
