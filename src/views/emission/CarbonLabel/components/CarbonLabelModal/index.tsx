import { FC, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode.react';
import { Button, Spin } from 'antd';
import carbonLabel from '@src/assets/icon/carbonLabel/carbonLabel.png';
import offsetLabel from '@src/assets/icon/carbonLabel/offsetLabel.png';
import reduceLabel from '@src/assets/icon/carbonLabel/reduceLabel.png';
import carbonStopQR from '@src/assets/icon/carbonLabel/carbonStopQR.jpeg';
import downIcon from '@src/assets/icon/carbonLabel/downIcon.svg';
import classNames from 'classnames';
import { IconFont } from '@/components/IconFont';
import { Toast } from '@/utils/verifty';
import { FormApplyApiInfo } from '../../ApplyFor/type';
import style from './index.module.less';
import { ApplyForLabelType, AuditForSource } from '../../constant';

type Props = {
  info: FormApplyApiInfo;
  hiddenBtn?: boolean;
  source?: number;
};

const { ACCOUNT, REDUCE, OFFSET } = ApplyForLabelType;

const { BOSS } = AuditForSource;

const labelStartOffset = ['44%', '44%', '46%'];

const labelPath = [
  'M 22 30 C 40 10 70 10 80 39',
  'M 22 27 C 40 9 70 10 80 36',
  'M 38 29 C 50 12 80 16 90 30',
];
const labelImgs = [carbonLabel, reduceLabel, offsetLabel];
const labelColor = ['#07C160', '#fff', '#07C160'];

export const CarbonLabelModal: FC<Props> = ({ info, hiddenBtn, source }) => {
  const carbonLabelRef = useRef(null);
  const { labelType, brand, accountObj, reduceObj } = info;

  const getPreviewUrl = () => {
    if (import.meta.env.REACT_APP_API_URL.includes('test')) {
      return 'https://carbon-label-test.carbonstop.com';
    }

    if (import.meta.env.REACT_APP_API_URL.includes('dev')) {
      return 'https://carbon-label-dev.carbonstop.com';
    }
    if (import.meta.env.REACT_APP_API_URL.includes('pre')) {
      return 'https://carbon-label-test.carbonstop.com';
    }
    return 'https://carbon-label.carbonstop.com';
  };

  const previewSrc = `${getPreviewUrl()}?applyNum=${info.applyNum}&source=${
    source === null ? BOSS : source
  }&version=${info?.version || ''}`;

  const accountNum =
    labelType === ACCOUNT ? accountObj?.perEmission : undefined;
  const reduceNum = labelType === REDUCE ? reduceObj?.perEmission : undefined;

  // 数值回显
  const showNum = accountNum || reduceNum;

  const [loading, setLoading] = useState(false);

  /**
   * @params containerDom: 包裹待转化的DOM，
   * 即本例中的 <div class="container" ref="containerDom">
   */
  const makePoster = async (containerDom: HTMLElement | null | undefined) => {
    let posterUrl = '';
    if (!containerDom) {
      return posterUrl;
    }
    // 设置配置项，可以在官方文档查
    const options = {
      scale: 3, // 放大倍数，消除截图锯齿
      width: containerDom?.offsetWidth, // 生成的图片宽度，单位px
      height: containerDom.offsetHeight, // 生成的图片高度，单位px
      backgroundColor: null, // 设置背景色，null表示透明。若不设置此项，默认是白色背景
      // element 是 containerDom 的后代元素
      // 这里类名包含 “button-group” 的元素将不会出现在生成的图片中
      // ignoreElements: (element: Element) => {
      //   const isButtons = element.classList.contains('examine');
      //   return isButtons;
      // },
    };
    const canvas = await html2canvas(containerDom, options);
    posterUrl = canvas.toDataURL('image/png');
    return posterUrl;
  };

  /**
   * 保存图片
   */
  const saveClick = async () => {
    Toast('success', '下载中...');
    setLoading(true);
    if (carbonLabelRef.current) {
      setTimeout(async () => {
        const urlPath = await makePoster(carbonLabelRef.current);

        let a: HTMLAnchorElement | null = document.createElement('a');
        a.href = urlPath;
        a.download = '碳标签';
        a.click();
        a = null;
        setLoading(false);
      }, 200);
    }
  };

  /**
   * 下载二维码
   */
  const saveQR = async () => {
    Toast('success', '下载中...');
    setLoading(true);
    const canvasImg = document.getElementById('qrCode') as HTMLCanvasElement; // 获取canvas类型的二维码
    setTimeout(async () => {
      if (canvasImg) {
        let a: HTMLAnchorElement | null = document.createElement('a');
        a.href = canvasImg.toDataURL('image/png');
        a.download = '二维码';
        a.click();
        a = null;
        setLoading(false);
      }
    }, 200);
  };

  return (
    <Spin spinning={loading}>
      <div className={style.carbonLabelModalMain}>
        <div
          className={style.everyMain}
          style={hiddenBtn ? { height: 210 } : {}}
        >
          <div className={style.title}>碳标签</div>
          <div
            className={classNames(style.carbonImg, {
              [style.labelImgMainOffset]: labelType === OFFSET,
              [style.labelImgMainAccount]: labelType === ACCOUNT,
            })}
            ref={carbonLabelRef}
          >
            <div className={style.circular}>
              <svg viewBox='0 0 100 100'>
                <path d={labelPath[labelType]} id='circle' />
                <text
                  textAnchor='middle'
                  style={{
                    fill: labelColor[labelType],
                  }}
                >
                  <textPath
                    xlinkHref='#circle'
                    startOffset={labelStartOffset[labelType]}
                  >
                    {brand}
                  </textPath>
                </text>
              </svg>
            </div>
            {labelType !== OFFSET && showNum && (
              <>
                <div className={style.labelNum}>
                  {labelType === REDUCE && (
                    <img
                      className={style.labelDownIcon}
                      src={downIcon}
                      alt='下降icon'
                    />
                  )}
                  {showNum}
                </div>
                <div className={style.labelUnit}>{accountObj?.unitName}</div>
              </>
            )}
            <img src={labelImgs[labelType]} alt='碳标签' />
          </div>
          {!hiddenBtn && (
            <Button
              className={style.downLoadMain}
              type='text'
              onClick={saveClick}
            >
              <IconFont
                type='icon-icon-xiazai-3'
                style={{ fontSize: '16px' }}
              />
              下载碳标签
            </Button>
          )}
        </div>
        <div
          className={style.everyMain}
          style={hiddenBtn ? { height: 210 } : {}}
        >
          <div className={style.title}>二维码</div>
          <div className={style.qrCodeMain}>
            <QRCode
              id='qrCode'
              level='H'
              value={previewSrc}
              size={110} // 二维码的大小
              fgColor='#000000' // 二维码的颜色
              style={{ margin: 'auto' }}
              imageSettings={{
                // 二维码中间的logo图片
                src: carbonStopQR,
                height: 20,
                width: 20,
                excavate: false, // 中间图片所在的位置是否镂空
              }}
            />
          </div>
          {!hiddenBtn && (
            <Button className={style.downLoadMain} type='text' onClick={saveQR}>
              <IconFont
                type='icon-icon-xiazai-3'
                style={{ fontSize: '16px' }}
              />
              下载二维码
            </Button>
          )}
        </div>
      </div>
    </Spin>
  );
};
