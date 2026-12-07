import { FC } from 'react';

import carbonLabel from '@src/assets/icon/carbonLabel/carbonLabel.svg';
import offsetLabel from '@src/assets/icon/carbonLabel/offsetLabel.svg';
import reduceLabel from '@src/assets/icon/carbonLabel/reduceLabel.svg';

import downIcon from '@src/assets/icon/carbonLabel/downIcon.svg';
import classNames from 'classnames';
import { ApplyForLabelType } from '../../constant';
import style from './index.module.less';

type Props = {
  type: number;
  brand: string;
  num?: number | null;
  unitName?: string;
};

const { ACCOUNT, REDUCE, OFFSET } = ApplyForLabelType;

export const LabelTypeImg: FC<Props> = ({ type, brand, num, unitName }) => {
  const labelStartOffset = ['44%', '44%', '45%'];
  const labelPath = [
    'M 22 30 C 40 10 70 10 80 39',
    'M 22 27 C 40 9 70 10 80 36',
    'M 32 27 C 50 11 80 16 87 35',
  ];
  const labelImgs = [carbonLabel, reduceLabel, offsetLabel];
  const labelColor = ['#07C160', '#fff', '#07C160'];

  return (
    <div
      className={classNames(style.labelImgMain, {
        [style.labelImgMainOffset]: type === OFFSET,
        [style.labelImgMainAccount]: type === ACCOUNT,
      })}
    >
      <div className={style.circular}>
        <svg viewBox='0 0 100 100'>
          <path d={labelPath[type]} id='circle' />
          <text
            textAnchor='middle'
            style={{
              fill: labelColor[type],
            }}
          >
            <textPath xlinkHref='#circle' startOffset={labelStartOffset[type]}>
              {brand}
            </textPath>
          </text>
        </svg>
      </div>
      {type !== OFFSET && num && (
        <>
          <div className={style.labelNum}>
            {type === REDUCE && (
              <img
                className={style.labelDownIcon}
                src={downIcon}
                alt='下降icon'
              />
            )}
            {num}
          </div>
          <div className={style.labelUnit}>{unitName}</div>
        </>
      )}

      <img className={style.labelImg} src={labelImgs[type]} alt='标签地址' />
    </div>
  );
};
